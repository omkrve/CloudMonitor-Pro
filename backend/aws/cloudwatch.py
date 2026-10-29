import boto3
from datetime import datetime, timedelta
from botocore.exceptions import ClientError


class CloudWatchService:

    def __init__(self, region="ap-south-1"):

        self.cloudwatch = boto3.client(
            "cloudwatch",
            region_name=region
        )

    # =========================================================
    # EC2 METRICS
    # =========================================================

    def get_metric(self, instance_id, metric_name):

        try:

            end_time = datetime.utcnow()
            start_time = end_time - timedelta(minutes=30)

            response = self.cloudwatch.get_metric_statistics(
                Namespace="AWS/EC2",
                MetricName=metric_name,

                Dimensions=[
                    {
                        "Name": "InstanceId",
                        "Value": instance_id
                    }
                ],

                StartTime=start_time,
                EndTime=end_time,

                Period=300,

                Statistics=["Average"]
            )

            datapoints = sorted(
                response.get("Datapoints", []),
                key=lambda x: x["Timestamp"]
            )

            return datapoints

        except ClientError as e:

            print(f"CloudWatch EC2 Error: {e}")

            return []

    # =========================================================
    # EC2 SPECIFIC METRICS
    # =========================================================

    def get_cpu_utilization(self, instance_id):

        return self.get_metric(
            instance_id,
            "CPUUtilization"
        )

    def get_network_in(self, instance_id):

        return self.get_metric(
            instance_id,
            "NetworkIn"
        )

    def get_network_out(self, instance_id):

        return self.get_metric(
            instance_id,
            "NetworkOut"
        )

    def get_disk_read(self, instance_id):

        return self.get_metric(
            instance_id,
            "DiskReadOps"
        )

    def get_disk_write(self, instance_id):

        return self.get_metric(
            instance_id,
            "DiskWriteOps"
        )

    # =========================================================
    # RDS METRICS
    # =========================================================

    def get_rds_metric(self, db_identifier, metric_name):

        try:

            end_time = datetime.utcnow()
            start_time = end_time - timedelta(minutes=30)

            response = self.cloudwatch.get_metric_statistics(
                Namespace="AWS/RDS",
                MetricName=metric_name,

                Dimensions=[
                    {
                        "Name": "DBInstanceIdentifier",
                        "Value": db_identifier
                    }
                ],

                StartTime=start_time,
                EndTime=end_time,

                Period=300,

                Statistics=["Average"]
            )

            datapoints = sorted(
                response.get("Datapoints", []),
                key=lambda x: x["Timestamp"]
            )

            return datapoints

        except ClientError as e:

            print(f"CloudWatch RDS Error: {e}")

            return []

    # =========================================================
    # RDS SPECIFIC METRICS
    # =========================================================

    def get_rds_cpu(self, db_identifier):

        return self.get_rds_metric(
            db_identifier,
            "CPUUtilization"
        )

    def get_rds_connections(self, db_identifier):

        return self.get_rds_metric(
            db_identifier,
            "DatabaseConnections"
        )

    def get_rds_free_storage(self, db_identifier):

        return self.get_rds_metric(
            db_identifier,
            "FreeStorageSpace"
        )

    def get_rds_read_iops(self, db_identifier):

        return self.get_rds_metric(
            db_identifier,
            "ReadIOPS"
        )

    def get_rds_write_iops(self, db_identifier):

        return self.get_rds_metric(
            db_identifier,
            "WriteIOPS"
        )

    # =========================================================
    # LAMBDA METRICS
    # =========================================================

    def get_lambda_metric(self, function_name, metric_name):

        try:

            end_time = datetime.utcnow()
            start_time = end_time - timedelta(minutes=30)

            response = self.cloudwatch.get_metric_statistics(
                Namespace="AWS/Lambda",
                MetricName=metric_name,

                Dimensions=[
                    {
                        "Name": "FunctionName",
                        "Value": function_name
                    }
                ],

                StartTime=start_time,
                EndTime=end_time,

                Period=300,

                Statistics=["Average"]
            )

            datapoints = sorted(
                response.get("Datapoints", []),
                key=lambda x: x["Timestamp"]
            )

            return datapoints

        except ClientError as e:

            print(f"CloudWatch Lambda Error: {e}")

            return []

    # =========================================================
    # LAMBDA SPECIFIC METRICS
    # =========================================================

    def get_lambda_invocations(self, function_name):

        return self.get_lambda_metric(
            function_name,
            "Invocations"
        )

    def get_lambda_errors(self, function_name):

        return self.get_lambda_metric(
            function_name,
            "Errors"
        )

    def get_lambda_duration(self, function_name):

        return self.get_lambda_metric(
            function_name,
            "Duration"
        )

    def get_lambda_throttles(self, function_name):

        return self.get_lambda_metric(
            function_name,
            "Throttles"
        )

    def get_lambda_concurrent_executions(self, function_name):

        return self.get_lambda_metric(
            function_name,
            "ConcurrentExecutions"
        )