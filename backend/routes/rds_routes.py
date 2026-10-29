from flask import Blueprint, jsonify
from aws.rds import RDSService


rds_bp = Blueprint("rds", __name__)

rds_service = RDSService()


@rds_bp.route("/api/rds", methods=["GET"])
def get_rds():

    try:

        databases = rds_service.get_databases()

        return jsonify(databases)

    except Exception as e:

        return jsonify({
            "error": "Unable to retrieve RDS databases",
            "message": str(e)
        }), 500