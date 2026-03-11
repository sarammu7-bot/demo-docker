from django.core.mail import EmailMessage
from django.conf import settings
from django_backend.models import Recipient
from django.db.models import Q
import logging

logger = logging.getLogger(__name__)


def smtp_send(email_obj):
    """
    Sends email using Django EmailMessage.
    Supports TO, CC, BCC via Recipient model.
    """

    try:
        recipients = Recipient.objects.filter(
            email=email_obj
        ).select_related("user")

        to_list = []
        cc_list = []
        bcc_list = []

        for r in recipients:
            if r.recipient_type == "TO":
                to_list.append(r.user.email)
            elif r.recipient_type == "CC":
                cc_list.append(r.user.email)
            elif r.recipient_type == "BCC":
                bcc_list.append(r.user.email)

        if not to_list:
            raise ValueError("At least one TO recipient is required")

        email = EmailMessage(
            subject=email_obj.subject,
            body=email_obj.body,
            from_email=settings.EMAIL_HOST_USER,
            to=to_list,
            cc=cc_list if cc_list else None,
            bcc=bcc_list if bcc_list else None,
        )

        attachments = getattr(email_obj, "attachments", None)

        if attachments:
            for attachment in attachments.all():
                try:
                    if attachment.file and attachment.file.path:
                        email.attach_file(attachment.file.path)
                except Exception as attach_error:
                    logger.warning(
                        f"Attachment error (Email ID {email_obj.id}, "
                        f"Attachment ID {attachment.id}): {attach_error}"
                    )

        email.send(fail_silently=False)

        logger.info(
            f"Email {email_obj.id} sent successfully "
            f"TO={to_list}, CC={cc_list}, BCC={bcc_list}"
        )

        return True

    except Exception as e:
        logger.error(
            f"Failed to send email {email_obj.id}: {str(e)}"
        )
        raise e