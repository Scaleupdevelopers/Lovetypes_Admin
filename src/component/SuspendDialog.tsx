import { useState } from "react";
import { Modal } from "react-bootstrap";
import { suspendUser } from "../Action/action";
import { AdminError, errorMessage } from "../coreFIles/helper";
import type { UserSummary } from "../types/admin";

interface Props {
  user: UserSummary;
  onClose: () => void;
  onMissing: (id: string) => void;
  onSuccess: () => void;
}

export default function SuspendDialog({ user, onClose, onMissing, onSuccess }: Props) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function confirm() {
    if (saving || user.status === "banned") return;
    setSaving(true);
    try {
      await suspendUser(user._id);
      onSuccess();
    } catch (error) {
      if (error instanceof AdminError && error.status === 404) {
        onMissing(user._id);
        return;
      }
      setError(errorMessage(error));
      setSaving(false);
    }
  }

  return (
    <Modal show centered onHide={() => !saving && onClose()} aria-labelledby="suspend-heading">
      <Modal.Header><Modal.Title id="suspend-heading">Suspend this user?</Modal.Title></Modal.Header>
      <Modal.Body>
        <p className="suspend-identity"><strong>{user.name || "Unnamed user"}</strong> ({user.email})</p>
        <p>Suspension revokes mobile access and removes the registered device. You cannot undo this here.</p>
        {error && <p className="validationErr" role="alert">{error}</p>}
      </Modal.Body>
      <Modal.Footer>
        <button className="btn btn-secondary" disabled={saving} onClick={onClose}>Cancel</button>
        <button className="btn btn-danger" disabled={saving} onClick={confirm}>
          {saving ? "Suspending…" : "Confirm suspension"}
        </button>
      </Modal.Footer>
    </Modal>
  );
}
