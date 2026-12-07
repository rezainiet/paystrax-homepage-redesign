import { merchantDatabase } from "./store.mjs";
import { atomic, audit } from "../admin/database.mjs";

export function getSupportQueue() {
  const db = merchantDatabase();
  return db.prepare(`SELECT t.id,t.subject,t.created,u.company FROM merchant_tickets t
    JOIN merchant_users u ON u.id=t.merchant ORDER BY t.created DESC LIMIT 100`).all().map(ticket => ({
    id: String(ticket.id), subject: String(ticket.subject), created: String(ticket.created), company: String(ticket.company),
    messages: db.prepare("SELECT author,body,created FROM merchant_messages WHERE ticket=? ORDER BY id").all(ticket.id).map(row => ({author:String(row.author), body:String(row.body), created:String(row.created)})),
  }));
}

export function replyToTicket(id: string, actorId: string, text: string) {
  if (!text.trim() || text.length > 3000) throw Error("Enter a reply of 1–3000 characters.");
  merchantDatabase();
  atomic((db: ReturnType<typeof merchantDatabase>) => {
    db.prepare("INSERT INTO merchant_messages(ticket,author,body,created) VALUES(?,?,?,?)").run(id,"Merchant operations",text.trim(),new Date().toISOString());
    audit(actorId,"Replied to support request "+id);
  });
}
