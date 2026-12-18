import { useState, type FormEvent } from "react";
import { Modal } from "react-bootstrap";
import { sendNotification } from "../Action/action";
import { AdminError, errorMessage } from "../coreFIles/helper";
import { buildNotification } from "../coreFIles/validation";
import type { Audience, DeliveryCounts, NotificationRequest } from "../types/admin";

interface Props {
  selected: string[];
  onClose: (sent: boolean) => void;
}

function hasCounts(data: unknown): data is DeliveryCounts {
  return typeof data === "object" && data !== null &&
    "sent" in data && typeof data.sent === "number" &&
    "failed" in data && typeof data.failed === "number";
}

export default function NotificationDialog({ selected, onClose }: Props) {
  const [audience, setAudience] = useState<Audience | "">("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [preview, setPreview] = useState<NotificationRequest>();
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<DeliveryCounts>();
  const [error, setError] = useState("");

  function review(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      setPreview(buildNotification(title, body, audience, selected));
    } catch (error) {
      setError(errorMessage(error));
    }
  }

  async function send() {
    if (sending || !preview || result) return;
    setSending(true);
    try {
      const counts = await sendNotification(preview);
      if (!hasCounts(counts)) throw new Error("The server did not return delivery counts.");
      setResult(counts);
    } catch (error) {
      if (error instanceof AdminError && hasCounts(error.data)) {
        setResult(error.data);
        setError(error.message);
      } else {
        setPreview(undefined);
        const uncertain = !(error instanceof AdminError) || error.status < 400 || error.status >= 500;
        setError(errorMessage(error) + (uncertain
          ? " Delivery is uncertain. Sending again may create duplicates." : ""));
      }
    } finally {
      setSending(false);
    }
  }

  function close() {
    if (!sending) onClose(result?.sent > 0);
  }

  return (
    <Modal show centered onHide={close} aria-labelledby="push-heading" backdrop={sending ? "static" : true}>
      <Modal.Header closeButton={!sending}>
        <Modal.Title id="push-heading">
          {result ? "Notification result" : preview ? "Confirm notification" : "Send notification"}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {preview ? (
          <div className="push-preview">
            <p>{preview.all ? "All eligible users, regardless of search filters." :
              `Selected users (${selected.length})`}</p>
            <h4>{preview.title}</h4>
            <p>{preview.body}</p>
          </div>
        ) : (
          <form id="push-form" onSubmit={review} onChange={() => setError("")} className="push-form">
            <fieldset>
              <legend>Audience</legend>
              <label>
                <input type="radio" name="audience" checked={audience === "selected"}
                  onChange={() => setAudience("selected")} />
                Selected users ({selected.length})
              </label>
              <label>
                <input type="radio" name="audience" checked={audience === "all"}
                  onChange={() => setAudience("all")} />
                All eligible users
              </label>
              <p>{audience === "all" ? "Search filters do not limit a broadcast." :
                "Select up to 500 accounts in Users."} Each eligible device is counted once, even if several accounts share it.</p>
            </fieldset>
            <label>Title
              <input className="form-control" value={title} onChange={event => setTitle(event.target.value)}
                placeholder="Up to 100 characters" />
            </label>
            <label>Message
              <textarea className="form-control" rows={4} value={body} onChange={event => setBody(event.target.value)}
                placeholder="Up to 500 characters" />
            </label>
          </form>
        )}
        {error && <p className="validationErr" role="alert">{error}</p>}
        {result && (
          <div className="push-result" role="status">
            <strong>Sent {result.sent} · Failed {result.failed}</strong>
            {result.sent > 0 && <p>Firebase accepted these sends. Devices may not have displayed them yet.</p>}
          </div>
        )}
      </Modal.Body>
      <Modal.Footer>
        {result ? <button className="btn btn-secondary" onClick={close}>Close</button> : preview ? (
          <>
            <button className="btn btn-secondary" disabled={sending} onClick={() => setPreview(undefined)}>Back</button>
            <button className="btn btn-primary" disabled={sending} onClick={send}>
              {sending ? "Sending…" : "Send"}
            </button>
          </>
        ) : (
          <>
            <button className="btn btn-secondary" onClick={close}>Cancel</button>
            <button className="btn btn-primary" form="push-form"
              disabled={!audience || (audience === "selected" && !selected.length)}>Review</button>
          </>
        )}
      </Modal.Footer>
    </Modal>
  );
}
