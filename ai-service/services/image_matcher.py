"""
OpenCV Animal Image Matching Service (Sprint 4).

Combines three complementary computer vision signals:
  1. ORB keypoint & descriptor matching (Lowe's ratio test with BFMatcher)
  2. Multi-region HSV color histogram correlation (full image + center focus)
  3. Structural edge/grayscale correlation (handles smooth or low-keypoint coats)

Returns ranked candidate matches with 0-100 similarity percentages and metric breakdowns.
"""

import time
import cv2
import numpy as np
import requests

REQUEST_TIMEOUT_SECONDS = 10
MAX_IMAGE_BYTES = 10 * 1024 * 1024  # 10MB safety cap
USER_AGENT = "PawRescueBD-AIMatcher/1.0"


def _download_image(url: str):
    """Fetch an image from HTTP/HTTPS URL and decode it into an OpenCV BGR array."""
    if not url or not isinstance(url, str):
        return None

    try:
        response = requests.get(
            url,
            timeout=REQUEST_TIMEOUT_SECONDS,
            headers={"User-Agent": USER_AGENT},
            stream=True,
        )
        response.raise_for_status()

        chunks = []
        total = 0
        for chunk in response.iter_content(chunk_size=65536):
            if not chunk:
                continue
            total += len(chunk)
            if total > MAX_IMAGE_BYTES:
                return None
            chunks.append(chunk)

        raw_bytes = b"".join(chunks)
        if not raw_bytes:
            return None

        arr = np.frombuffer(raw_bytes, dtype=np.uint8)
        image = cv2.imdecode(arr, cv2.IMREAD_COLOR)
        return image
    except Exception:
        return None


def _resize_for_orb(image: np.ndarray, max_dim: int = 512) -> np.ndarray:
    """Resize preserving aspect ratio so ORB runs fast and consistently."""
    h, w = image.shape[:2]
    scale = min(max_dim / max(h, w), 1.0)
    if scale < 1.0:
        return cv2.resize(image, (max(int(w * scale), 1), max(int(h * scale), 1)), interpolation=cv2.INTER_AREA)
    return image


def _extract_features(image: np.ndarray) -> dict:
    """Precompute ORB descriptors, HSV histograms, and structural map for an image."""
    resized = _resize_for_orb(image, 512)
    gray = cv2.cvtColor(resized, cv2.COLOR_BGR2GRAY)

    # 1. ORB keypoints & descriptors
    orb = cv2.ORB_create(nfeatures=600)
    keypoints, descriptors = orb.detectAndCompute(gray, None)

    # 2. HSV color histograms (full + center-cropped to emphasize the animal over background)
    std_img = cv2.resize(image, (256, 256), interpolation=cv2.INTER_AREA)
    hsv_full = cv2.cvtColor(std_img, cv2.COLOR_BGR2HSV)

    hist_full = cv2.calcHist([hsv_full], [0, 1], None, [32, 32], [0, 180, 0, 256])
    cv2.normalize(hist_full, hist_full, alpha=0, beta=1, norm_type=cv2.NORM_MINMAX)

    # Center 60% crop
    center_crop = hsv_full[51:205, 51:205]
    hist_center = cv2.calcHist([center_crop], [0, 1], None, [32, 32], [0, 180, 0, 256])
    cv2.normalize(hist_center, hist_center, alpha=0, beta=1, norm_type=cv2.NORM_MINMAX)

    # 3. Structural map (normalized 64x64 grayscale + Sobel gradient magnitude)
    small_gray = cv2.resize(gray, (64, 64), interpolation=cv2.INTER_AREA).astype(np.float32)
    gx = cv2.Sobel(small_gray, cv2.CV_32F, 1, 0, ksize=3)
    gy = cv2.Sobel(small_gray, cv2.CV_32F, 0, 1, ksize=3)
    grad_mag = cv2.magnitude(gx, gy)

    return {
        "keypoint_count": len(keypoints) if keypoints is not None else 0,
        "descriptors": descriptors,
        "hist_full": hist_full,
        "hist_center": hist_center,
        "small_gray": small_gray,
        "grad_mag": grad_mag,
    }


def _compute_orb_score(feat_a: dict, feat_b: dict):
    """Return ORB match percentage (0-100) or None if keypoints are insufficient."""
    desc_a = feat_a["descriptors"]
    desc_b = feat_b["descriptors"]

    if desc_a is None or desc_b is None or len(desc_a) < 8 or len(desc_b) < 8:
        return None

    matcher = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=False)
    try:
        knn_matches = matcher.knnMatch(desc_a, desc_b, k=2)
    except cv2.error:
        return None

    good_matches = 0
    for pair in knn_matches:
        if len(pair) == 2:
            m, n = pair
            if m.distance < 0.78 * n.distance:
                good_matches += 1

    denom = max(min(len(desc_a), len(desc_b)), 1)
    # Scale ratio generously since real photos from different angles match 15%-60% of keypoints
    raw_ratio = good_matches / denom
    score = min(raw_ratio * 220.0, 100.0)
    return round(float(score), 1)


def _compute_color_score(feat_a: dict, feat_b: dict) -> float:
    """Compare full and center-cropped HSV histograms using correlation."""
    corr_full = cv2.compareHist(feat_a["hist_full"], feat_b["hist_full"], cv2.HISTCMP_CORREL)
    corr_center = cv2.compareHist(feat_a["hist_center"], feat_b["hist_center"], cv2.HISTCMP_CORREL)

    # Map correlation [-1, 1] -> [0, 100] with emphasis on center region
    full_pct = max(0.0, min(100.0, ((corr_full + 1.0) / 2.0) * 100.0))
    center_pct = max(0.0, min(100.0, ((corr_center + 1.0) / 2.0) * 100.0))

    blended = 0.4 * full_pct + 0.6 * center_pct
    return round(float(blended), 1)


def _normalized_cosine(mat_a: np.ndarray, mat_b: np.ndarray) -> float:
    vec_a = mat_a.flatten()
    vec_b = mat_b.flatten()
    norm_a = np.linalg.norm(vec_a)
    norm_b = np.linalg.norm(vec_b)
    if norm_a == 0 or norm_b == 0:
        return 0.0
    cos_val = float(np.dot(vec_a, vec_b) / (norm_a * norm_b))
    return max(0.0, min(100.0, cos_val * 100.0))


def _compute_structure_score(feat_a: dict, feat_b: dict) -> float:
    """Compare normalized intensity & gradient structure between two images."""
    intensity_sim = _normalized_cosine(feat_a["small_gray"], feat_b["small_gray"])
    edge_sim = _normalized_cosine(feat_a["grad_mag"], feat_b["grad_mag"])
    return round(0.5 * intensity_sim + 0.5 * edge_sim, 1)


def _confidence_label(score: float) -> str:
    if score >= 70.0:
        return "high"
    if score >= 45.0:
        return "medium"
    return "low"


def compare_images(
    target_url: str,
    candidates: list,
    min_score: float = 15.0,
    limit: int = 8,
) -> dict:
    """
    Compare target_url against a list of candidate dicts: [{"id": 1, "image_url": "..."}].
    Returns ranked matches and diagnostic metadata.
    """
    started = time.perf_counter()

    target_img = _download_image(target_url)
    if target_img is None:
        raise ValueError("Unable to download or decode the target image URL.")

    target_features = _extract_features(target_img)

    matches = []
    analyzed_count = 0
    skipped_count = 0

    for item in candidates or []:
        cand_id = item.get("id")
        cand_url = item.get("image_url")
        if cand_id is None or not cand_url:
            skipped_count += 1
            continue

        cand_img = _download_image(cand_url)
        if cand_img is None:
            skipped_count += 1
            continue

        analyzed_count += 1
        cand_features = _extract_features(cand_img)

        orb_score = _compute_orb_score(target_features, cand_features)
        color_score = _compute_color_score(target_features, cand_features)
        structure_score = _compute_structure_score(target_features, cand_features)

        if orb_score is not None:
            combined = 0.45 * orb_score + 0.40 * color_score + 0.15 * structure_score
        else:
            combined = 0.65 * color_score + 0.35 * structure_score

        similarity_score = round(max(0.0, min(100.0, combined)), 1)

        if similarity_score >= float(min_score):
            matches.append(
                {
                    "id": cand_id,
                    "similarity_score": similarity_score,
                    "orb_score": orb_score if orb_score is not None else 0.0,
                    "color_score": color_score,
                    "structure_score": structure_score,
                    "confidence": _confidence_label(similarity_score),
                }
            )

    matches.sort(key=lambda m: m["similarity_score"], reverse=True)
    safe_limit = max(1, min(int(limit or 8), 25))
    elapsed_ms = round((time.perf_counter() - started) * 1000)

    return {
        "matches": matches[:safe_limit],
        "analyzed_count": analyzed_count,
        "skipped_count": skipped_count,
        "processing_ms": elapsed_ms,
    }
