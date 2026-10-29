import boto3


class RDSService:

    def __init__(self, region="ap-south-1"):
        self.rds = boto3.client(
            "rds",
            region_name=region
        )

    def get_databases(self):

        response = self.rds.describe_db_instances()

        databases = []

        for db in response.get("DBInstances", []):

            databases.append({
                "identifier": db.get("DBInstanceIdentifier"),
                "engine": db.get("Engine"),
                "engine_version": db.get("EngineVersion"),
                "status": db.get("DBInstanceStatus"),
                "instance_class": db.get("DBInstanceClass"),
                "availability_zone": db.get("AvailabilityZone"),
                "endpoint": (
                    db.get("Endpoint", {}).get("Address")
                    if db.get("Endpoint")
                    else None
                ),
                "port": (
                    db.get("Endpoint", {}).get("Port")
                    if db.get("Endpoint")
                    else None
                ),
                "storage": db.get("AllocatedStorage"),
                "multi_az": db.get("MultiAZ")
            })

        return databases