import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from app.core.config import settings

def send_match_notification_email(
    to_email: str,
    owner_name: str,
    lost_title: str,
    found_title: str,
    confidence_score: float,
    founder_contact: str
):
    """
    Sends automatic match alert notification email to the item owner 
    with details of matched item and founder contact info.
    """
    if not settings.SMTP_USER or not settings.SMTP_PASSWORD:
        print(f"[Email Notification Simulated] To: {to_email} | Match Score: {confidence_score:.2f}% | Lost: {lost_title} <-> Found: {found_title}")
        return True

    try:
        subject = f"🚨 AI Lost & Found Match Alert! High Confidence Match ({int(confidence_score * 100)}%)"
        
        body = f"""
Dear {owner_name},

Great news! Our AI Lost & Found Assistant has detected a potential match for your lost item with a confidence score of {int(confidence_score * 100)}%.

Item Details:
------------------------------------------
Your Lost Item: {lost_title}
Matched Found Item: {found_title}
Match Confidence: {confidence_score * 100:.1f}%

Collection & Contact Instructions:
------------------------------------------
Please contact the person who reported finding this item:
Contact Details: {founder_contact}

Please log in to your dashboard to view complete details, photos, and mark your item as resolved once recovered.

Best regards,
AI Lost & Found Team
        """

        msg = MIMEMultipart()
        msg['From'] = settings.EMAILS_FROM_EMAIL
        msg['To'] = to_email
        msg['Subject'] = subject
        msg.attach(MIMEText(body, 'plain'))

        server = smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT)
        server.starttls()
        server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
        server.send_message(msg)
        server.quit()
        
        print(f"Match notification email successfully sent to {to_email}")
        return True
    except Exception as e:
        print(f"Failed to send email notification to {to_email}: {e}")
        return False
