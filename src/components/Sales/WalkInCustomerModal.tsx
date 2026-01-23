"use client";

import { useState } from "react";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";

interface Props {
  open: boolean;
  onClose: () => void;
  onConfirm: (data: {
    name?: string;
    phone?: string;
  }) => void;
}

export default function WalkInCustomerModal({
  open,
  onClose,
  onConfirm,
}: Props) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div
        className="w-full max-w-md rounded-xl bg-white dark:bg-gray-900 p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="mb-4 text-lg font-semibold text-center">
          Walk-in Customer
        </h3>

        <p className="mb-4 text-sm text-center text-gray-500">
          Customer details are optional. You can continue without filling them.
        </p>

        <div className="space-y-4">
          <Input
            placeholder="Customer Name (optional)"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <Input
            placeholder="Phone Number (optional)"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <Button
            variant="outline"
            onClick={() => {
              setName("");
              setPhone("");
              onClose();
            }}
          >
            Cancel
          </Button>

          <Button
            onClick={() => {
              onConfirm({
                name: name || undefined,
                phone: phone || undefined,
              });
              setName("");
              setPhone("");
              onClose();
            }}
          >
            Continue
          </Button>
        </div>
      </div>
    </div>
  );
}
