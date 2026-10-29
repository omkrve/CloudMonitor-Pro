from aws.ec2 import EC2Service
from aws.s3 import S3Service
from aws.rds import RDSService
from aws.lambda_service import LambdaService
from aws.cloudwatch import CloudWatchService
from aws.alarms import AlarmService
from services.health_service import HealthService


class DashboardService:

    def __init__(self):

        self.ec2 = EC2Service()
        self.s3 = S3Service()
        self.rds = RDSService()
        self.lambda_service = LambdaService()

        self.cloudwatch = CloudWatchService()
        self.health = HealthService()
        self.alarm = AlarmService()


    def get_dashboard_data(self):

        # =====================================================
        # FETCH AWS RESOURCES
        # =====================================================

        ec2_instances = self.ec2.get_instances()
        s3_buckets = self.s3.get_buckets()
        rds_databases = self.rds.get_databases()
        lambda_functions = self.lambda_service.get_functions()

        alarms = self.alarm.get_alarms()


        # =====================================================
        # EC2 METRICS
        # =====================================================

        cpu = 0
        network_in = 0
        network_out = 0
        disk_read = 0
        disk_write = 0


        # =====================================================
        # RDS METRICS
        # =====================================================

        rds_cpu = 0
        rds_connections = 0
        rds_free_storage = 0
        rds_read_iops = 0
        rds_write_iops = 0


        # =====================================================
        # LAMBDA METRICS
        # =====================================================

        lambda_invocations = 0
        lambda_errors = 0
        lambda_duration = 0
        lambda_throttles = 0
        lambda_concurrency = 0


        # =====================================================
        # CHART DATA
        #
        # These arrays contain the historical CloudWatch
        # datapoints used by the frontend charts.
        # =====================================================

        cpu_chart = []
        network_in_chart = []
        network_out_chart = []


        # =====================================================
        # EC2 CLOUDWATCH
        # =====================================================

        if ec2_instances:

            instance_id = ec2_instances[0]["instance_id"]


            # -------------------------------------------------
            # CPU
            # -------------------------------------------------

            cpu_data = self.cloudwatch.get_cpu_utilization(
                instance_id
            )


            # -------------------------------------------------
            # Network In
            # -------------------------------------------------

            network_in_data = self.cloudwatch.get_network_in(
                instance_id
            )


            # -------------------------------------------------
            # Network Out
            # -------------------------------------------------

            network_out_data = self.cloudwatch.get_network_out(
                instance_id
            )


            # -------------------------------------------------
            # Disk Read
            # -------------------------------------------------

            disk_read_data = self.cloudwatch.get_disk_read(
                instance_id
            )


            # -------------------------------------------------
            # Disk Write
            # -------------------------------------------------

            disk_write_data = self.cloudwatch.get_disk_write(
                instance_id
            )


            # =================================================
            # LATEST EC2 VALUES
            # =================================================

            if cpu_data:

                cpu = round(
                    cpu_data[-1]["Average"],
                    2
                )


            if network_in_data:

                network_in = round(
                    network_in_data[-1]["Average"],
                    2
                )


            if network_out_data:

                network_out = round(
                    network_out_data[-1]["Average"],
                    2
                )


            if disk_read_data:

                disk_read = round(
                    disk_read_data[-1]["Average"],
                    2
                )


            if disk_write_data:

                disk_write = round(
                    disk_write_data[-1]["Average"],
                    2
                )


            # =================================================
            # HISTORICAL DATA FOR CHARTS
            # =================================================

            cpu_chart = cpu_data
            network_in_chart = network_in_data
            network_out_chart = network_out_data


        # =====================================================
        # RDS CLOUDWATCH
        # =====================================================

        if rds_databases:

            db_identifier = rds_databases[0]["identifier"]


            # -------------------------------------------------
            # RDS CPU
            # -------------------------------------------------

            rds_cpu_data = self.cloudwatch.get_rds_cpu(
                db_identifier
            )


            # -------------------------------------------------
            # Database Connections
            # -------------------------------------------------

            rds_connections_data = (
                self.cloudwatch.get_rds_connections(
                    db_identifier
                )
            )


            # -------------------------------------------------
            # Free Storage
            # -------------------------------------------------

            rds_free_storage_data = (
                self.cloudwatch.get_rds_free_storage(
                    db_identifier
                )
            )


            # -------------------------------------------------
            # Read IOPS
            # -------------------------------------------------

            rds_read_iops_data = (
                self.cloudwatch.get_rds_read_iops(
                    db_identifier
                )
            )


            # -------------------------------------------------
            # Write IOPS
            # -------------------------------------------------

            rds_write_iops_data = (
                self.cloudwatch.get_rds_write_iops(
                    db_identifier
                )
            )


            # =================================================
            # LATEST RDS VALUES
            # =================================================

            if rds_cpu_data:

                rds_cpu = round(
                    rds_cpu_data[-1]["Average"],
                    2
                )


            if rds_connections_data:

                rds_connections = round(
                    rds_connections_data[-1]["Average"],
                    2
                )


            if rds_free_storage_data:

                rds_free_storage = round(
                    rds_free_storage_data[-1]["Average"],
                    2
                )


            if rds_read_iops_data:

                rds_read_iops = round(
                    rds_read_iops_data[-1]["Average"],
                    2
                )


            if rds_write_iops_data:

                rds_write_iops = round(
                    rds_write_iops_data[-1]["Average"],
                    2
                )


        # =====================================================
        # LAMBDA CLOUDWATCH
        # =====================================================

        if lambda_functions:

            function_name = lambda_functions[0]["name"]


            # -------------------------------------------------
            # Invocations
            # -------------------------------------------------

            invocation_data = (
                self.cloudwatch.get_lambda_invocations(
                    function_name
                )
            )


            # -------------------------------------------------
            # Errors
            # -------------------------------------------------

            error_data = (
                self.cloudwatch.get_lambda_errors(
                    function_name
                )
            )


            # -------------------------------------------------
            # Duration
            # -------------------------------------------------

            duration_data = (
                self.cloudwatch.get_lambda_duration(
                    function_name
                )
            )


            # -------------------------------------------------
            # Throttles
            # -------------------------------------------------

            throttle_data = (
                self.cloudwatch.get_lambda_throttles(
                    function_name
                )
            )


            # -------------------------------------------------
            # Concurrent Executions
            # -------------------------------------------------

            concurrency_data = (
                self.cloudwatch.get_lambda_concurrent_executions(
                    function_name
                )
            )


            # =================================================
            # LATEST LAMBDA VALUES
            # =================================================

            if invocation_data:

                lambda_invocations = round(
                    invocation_data[-1]["Average"],
                    2
                )


            if error_data:

                lambda_errors = round(
                    error_data[-1]["Average"],
                    2
                )


            if duration_data:

                lambda_duration = round(
                    duration_data[-1]["Average"],
                    2
                )


            if throttle_data:

                lambda_throttles = round(
                    throttle_data[-1]["Average"],
                    2
                )


            if concurrency_data:

                lambda_concurrency = round(
                    concurrency_data[-1]["Average"],
                    2
                )


        # =====================================================
        # OVERALL HEALTH
        # =====================================================

        overall_health = self.health.get_health(
            cpu
        )


        # =====================================================
        # RETURN DASHBOARD DATA
        # =====================================================

        return {

            # =================================================
            # SUMMARY
            # =================================================

            "summary": {

                "running_instances": len(
                    [
                        i
                        for i in ec2_instances
                        if i["state"] == "running"
                    ]
                ),

                "stopped_instances": len(
                    [
                        i
                        for i in ec2_instances
                        if i["state"] == "stopped"
                    ]
                ),

                "total_instances": len(
                    ec2_instances
                ),

                "total_buckets": len(
                    s3_buckets
                ),

                "total_databases": len(
                    rds_databases
                ),

                "total_functions": len(
                    lambda_functions
                ),

                "overall_health": overall_health

            },


            # =================================================
            # EC2 METRICS
            # =================================================

            "metrics": {

                "cpu_utilization": cpu,

                "network_in": network_in,

                "network_out": network_out,

                "disk_read_ops": disk_read,

                "disk_write_ops": disk_write

            },


            # =================================================
            # CHART DATA
            #
            # Historical CloudWatch datapoints
            # =================================================

            "charts": {

                "cpu": cpu_chart,

                "network_in": network_in_chart,

                "network_out": network_out_chart

            },


            # =================================================
            # RDS METRICS
            # =================================================

            "rds_metrics": {

                "cpu_utilization": rds_cpu,

                "database_connections": rds_connections,

                "free_storage_space": rds_free_storage,

                "read_iops": rds_read_iops,

                "write_iops": rds_write_iops

            },


            # =================================================
            # LAMBDA METRICS
            # =================================================

            "lambda_metrics": {

                "invocations": lambda_invocations,

                "errors": lambda_errors,

                "duration": lambda_duration,

                "throttles": lambda_throttles,

                "concurrent_executions": lambda_concurrency

            },


            # =================================================
            # ALERTS
            # =================================================

            "alerts": alarms,


            # =================================================
            # AWS RESOURCES
            # =================================================

            "ec2": ec2_instances,

            "s3": s3_buckets,

            "rds": rds_databases,

            "lambda": lambda_functions

        }