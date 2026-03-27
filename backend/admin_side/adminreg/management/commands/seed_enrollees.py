from datetime import date

from django.core.management.base import BaseCommand

from adminreg.models import Enrollee


class Command(BaseCommand):
    help = "Seed sample enrollees for local/demo testing"

    def handle(self, *args, **options):
        samples = [
            {
                "enrollee_code": "ENR001",
                "tracking_number": "AP-2026-0001",
                "full_name": "VELASCO, NEIL Y.",
                "program": "BS Entrepreneurship",
                "year_level": "1st Year",
                "application_date": date(2026, 6, 17),
                "documents_submitted": 1,
                "total_documents": 4,
                "status": "Pending",
                "birth_date": date(2005, 3, 16),
                "contact_number": "0912-345-6789",
                "guardian_name": "Theresa Velasco",
                "email": "neil.velasco@example.com",
                "address": "123 Main St, Bacoor, Cavite",
                "guardian_contact": "0912-345-6788",
                "attachments": [
                    {
                        "name": "Form_137_VELASCO_NEIL_Y.pdf",
                        "type": "pdf",
                        "url": "https://via.placeholder.com/600x800?text=Form+137",
                        "reviewStatus": "Approved",
                    }
                ],
            },
            {
                "enrollee_code": "ENR002",
                "tracking_number": "AP-2026-0002",
                "full_name": "SOHOT, KENNETH L.",
                "program": "BS Entrepreneurship",
                "year_level": "1st Year",
                "application_date": date(2026, 6, 18),
                "documents_submitted": 0,
                "total_documents": 4,
                "status": "Pending",
                "birth_date": date(2006, 1, 12),
                "contact_number": "0956-548-5863",
                "guardian_name": "Liza Sohot",
                "email": "kenneth.sohot@example.com",
                "address": "124 Main St, Bacoor, Cavite",
                "guardian_contact": "0917-111-2222",
                "attachments": [],
            },
        ]

        created_count = 0
        updated_count = 0

        for sample in samples:
            enrollee, created = Enrollee.objects.get_or_create(
                enrollee_code=sample["enrollee_code"],
                defaults=sample,
            )

            if created:
                created_count += 1
                continue

            for field, value in sample.items():
                setattr(enrollee, field, value)
            enrollee.save()
            updated_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Seed complete. Created: {created_count}, Updated: {updated_count}"
            )
        )
