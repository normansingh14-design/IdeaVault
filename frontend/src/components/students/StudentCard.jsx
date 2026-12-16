import { useState } from "react";
import Card from "../ui/Card";
import Button from "../ui/Button";
export default function StudentCard({ student, canManage, onEdit, onDelete }) {
  const [confirming, setConfirming] = useState(false);
  return (
    <Card>
      <p className="text-lg font-semibold text-slate-900">{student.name}</p>
      <p className="text-slate-600">{student.course}</p>
      {canManage && (
        <div className="mt-4 flex flex-wrap gap-2">
          {confirming ? (
            <>
              <Button variant="danger" onClick={() => onDelete(student)}>
                Yes, delete
              </Button>
              <Button variant="outline" onClick={() => setConfirming(false)}>
                Cancel
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={() => onEdit(student)}>
                Edit
              </Button>
              <Button variant="ghost" onClick={() => setConfirming(true)}>
                Delete
              </Button>
            </>
          )}
        </div>
      )}
    </Card>
  );
}
