from flask import Blueprint, jsonify
from aws.cloudwatch import CloudWatchService

rds_metrics_bp = Blueprint("rds_metrics", __name__)

cloudwatch_service = CloudWatchService()


@rds_metrics_bp.route(
    "/api/rds/<db_identifier>/metrics",
    methods=["GET"]
)
def get_rds_metrics(db_identifier):

    try:

        return jsonify({
            "database": db_identifier,

            "cpu_utilization":
                cloudwatch_service.get_rds_cpu(db_identifier),

            "database_connections":
                cloudwatch_service.get_rds_connections(db_identifier),

            "free_storage":
                cloudwatch_service.get_rds_free_storage(db_identifier),

            "read_iops":
                cloudwatch_service.get_rds_read_iops(db_identifier),

            "write_iops":
                cloudwatch_service.get_rds_write_iops(db_identifier)
        })

    except Exception as e:

        return jsonify({
            "error": "Unable to retrieve RDS metrics",
            "message": str(e)
        }), 500