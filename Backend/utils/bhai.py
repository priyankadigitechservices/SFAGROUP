import mailbox

mbox = mailbox.mbox("mail.mbox")

for msg in mbox:
    for part in msg.walk():
        if part.get_content_disposition() == "attachment":
            filename = part.get_filename()
            data = part.get_payload(decode=True)
            with open(filename, "wb") as f:
                f.write(data)
            print("Saved:", filename)
