import os
import cv2
from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS
from services.image_matcher import compare_images

load_dotenv()

app = Flask(__name__)
CORS(app)


@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "success": True,
        "service": "animal-rescue-ai-service",
        "opencv_version": cv2.__version__,
        "message": "Python OpenCV AI matching service is running",
    }), 200


@app.route("/api/match", methods=["POST"])
def match_images():
    """
    Compare a target pet photo against candidate pet photos using OpenCV.
    Expected JSON payload:
    {
        "target_url": "https://...",
        "candidates": [{"id": 1, "image_url": "https://..."}],
        "min_score": 15,
        "limit": 8
    }
    """
    payload = request.get_json(silent=True) or {}
    target_url = payload.get("target_url")
    candidates = payload.get("candidates", [])
    min_score = payload.get("min_score", 15.0)
    limit = payload.get("limit", 8)

    if not target_url or not isinstance(target_url, str):
        return jsonify({"success": False, "message": "target_url is required"}), 400

    if not isinstance(candidates, list):
        return jsonify({"success": False, "message": "candidates must be a list"}), 400

    try:
        result = compare_images(
            target_url=target_url,
            candidates=candidates,
            min_score=min_score,
            limit=limit,
        )
        return jsonify({
            "success": True,
            "message": "Image comparison completed successfully",
            **result,
        }), 200
    except ValueError as err:
        return jsonify({"success": False, "message": str(err)}), 422
    except Exception as err:
        return jsonify({"success": False, "message": f"Image matching error: {err}"}), 500


if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    debug = os.getenv("FLASK_DEBUG", "true").lower() == "true"
    app.run(host="0.0.0.0", port=port, debug=debug)
