from flask import Blueprint, jsonify

from aws.cloudwatch import CloudWatchService


cloudwatch_bp = Blueprint(
    "cloudwatch",
    __name__
)


cloudwatch_service = CloudWatchService()


# =========================================================
# EC2 CPU METRICS
# =========================================================

@cloudwatch_bp.route(
    "/api/cpu/<instance_id>",
    methods=["GET"]
)
def get_cpu(instance_id):

    data = cloudwatch_service.get_cpu_utilization(
        instance_id
    )

    return jsonify(data)


# =========================================================
# EC2 ALL METRICS
# =========================================================

@cloudwatch_bp.route(
    "/api/ec2/metrics/<instance_id>",
    methods=["GET"]
)
def get_ec2_metrics(instance_id):

    cpu = cloudwatch_service.get_cpu_utilization(
        instance_id
    )

    network_in = cloudwatch_service.get_network_in(
        instance_id
    )

    network_out = cloudwatch_service.get_network_out(
        instance_id
    )

    disk_read = cloudwatch_service.get_disk_read(
        instance_id
    )

    disk_write = cloudwatch_service.get_disk_write(
        instance_id
    )

    return jsonify({

        "instance_id": instance_id,

        "cpu": cpu,

        "network_in": network_in,

        "network_out": network_out,

        "disk_read": disk_read,

        "disk_write": disk_write

    })