from flask import Blueprint, jsonify
from aws.cloudwatch import CloudWatchService


lambda_metrics_bp = Blueprint(
    "lambda_metrics",
    __name__
)

cloudwatch_service = CloudWatchService()


@lambda_metrics_bp.route(
    "/api/lambda/<function_name>/metrics",
    methods=["GET"]
)
def get_lambda_metrics(function_name):

    try:

        return jsonify({

            "function": function_name,

            "invocations":
                cloudwatch_service.get_lambda_invocations(
                    function_name
                ),

            "errors":
                cloudwatch_service.get_lambda_errors(
                    function_name
                ),

            "duration":
                cloudwatch_service.get_lambda_duration(
                    function_name
                ),

            "throttles":
                cloudwatch_service.get_lambda_throttles(
                    function_name
                ),

            "concurrent_executions":
                cloudwatch_service.get_lambda_concurrent_executions(
                    function_name
                )
        })

    except Exception as e:

        return jsonify({

            "error":
                "Unable to retrieve Lambda metrics",

            "message":
                str(e)

        }), 500