class HealthService:

    def get_health(self, cpu):

        if cpu < 30:
            return {
                "status": "Healthy",
                "color": "green"
            }

        elif cpu < 50:
            return {
                "status": "Warning",
                "color": "yellow"
            }

        else:
            return {
                "status": "Critical",
                "color": "red"
            }