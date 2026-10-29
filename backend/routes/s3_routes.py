from flask import Blueprint, jsonify
from aws.s3 import S3Service

s3_bp = Blueprint("s3", __name__)

s3_service = S3Service()


@s3_bp.route("/api/s3", methods=["GET"])
def get_s3():
    return jsonify(s3_service.get_buckets())