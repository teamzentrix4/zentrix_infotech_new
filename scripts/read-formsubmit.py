"""Read local exports of the five FormSubmit forms in kmjnhbgvzen."""
import json
import mailbox
import re
import sys
from datetime import timezone
from email import policy
from email.parser import BytesParser
from email.utils import parseaddr, parsedate_to_datetime
from html.parser import HTMLParser
from pathlib import Path


FORMS = {
    "New Contact Form Submission": "contact",
    "New Tech Services Inquiry from ": "landing",
    "New Query from Popup Form - ": "popup",
    "New Query from Website": "query",
    "New Support Request from ": "support",
}


class Table(HTMLParser):
    def __init__(self):
        super().__init__()
        self.rows = []
        self.row = []
        self.text = None

    def handle_starttag(self, tag, attrs):
        if tag == "tr":
            self.row = []
        elif tag in ("td", "th"):
            self.text = []
        elif tag == "br" and self.text is not None:
            self.text.append("\n")

    def handle_data(self, data):
        if self.text is not None:
            self.text.append(data)

    def handle_endtag(self, tag):
        if tag in ("td", "th") and self.text is not None:
            self.row.append("".join(self.text).strip())
            self.text = None
        elif tag == "tr" and len(self.row) == 2:
            self.rows.append(self.row)
            self.row = []


def fields_from(mail):
    html = mail.get_body(preferencelist=("html",))
    if html:
        table = Table()
        table.feed(html.get_content())
        fields = {}
        for cell, value in table.rows:
            key = cell.lower().rstrip(":").strip()
            if key in {"name", "email", "phone", "mobile", "service", "city", "message"}:
                fields[key] = value
        if fields.get("email") and fields.get("name"):
            return fields
    plain = mail.get_body(preferencelist=("plain",))
    text = plain.get_content() if plain else ""
    labels = re.compile(r"^(name|email|phone|mobile|service|city|message)[ \t]*[:\t][ \t]*", re.I | re.M)
    parts = labels.split(text)
    return {key.lower(): value.strip() for key, value in zip(parts[1::2], parts[2::2])}


def messages(path):
    parser = BytesParser(policy=policy.default)
    if path.suffix.lower() == ".eml":
        with path.open("rb") as stream:
            yield parser.parse(stream)
    elif path.suffix.lower() == ".mbox":
        box = mailbox.mbox(path, factory=parser.parse, create=False)
        try:
            yield from box
        finally:
            box.close()
    else:
        sys.exit("Expected an .eml or .mbox file.")


def read_exports(paths):
    result = {"scanned": 0, "unreadable": 0, "leads": []}
    for path in paths:
        for mail in messages(path):
            result["scanned"] += 1
            sender = parseaddr(str(mail.get("From", "")))[1].lower()
            subject = str(mail.get("Subject", ""))
            form = next((v for k, v in FORMS.items() if subject.startswith(k)), None)
            if not form or not sender.endswith("@formsubmit.co"):
                continue
            try:
                fields = fields_from(mail)
                sent = parsedate_to_datetime(str(mail.get("Date", "")))
                if not sent.tzinfo or not fields.get("name") or not re.fullmatch(r"\S+@\S+\.\S+", fields.get("email", "")):
                    raise ValueError("Incomplete submission")
            except (ValueError, LookupError, TypeError):
                result["unreadable"] += 1
                continue
            message = fields.get("message", "")
            if fields.get("city"):
                message = (message + "\nCity: " + fields["city"]).strip()
            result["leads"].append({
                "created_at": sent.astimezone(timezone.utc).isoformat(),
                "name": fields["name"], "email": fields["email"],
                "phone": fields.get("phone") or fields.get("mobile"),
                "service": fields.get("service"), "message": message,
                "source": "FormSubmit / " + form,
            })
    return result


if __name__ == "__main__":
    print(json.dumps(read_exports(map(Path, sys.argv[1:]))))
