"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AtlasLocationPicker,
  type AtlasLocationValue,
} from "@/features/create";

type LocationPickerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (location: { locationId: string; label: string }) => void;
};

export function LocationPicker({
  open,
  onOpenChange,
  onSelect,
}: LocationPickerProps) {
  const [value, setValue] = useState<AtlasLocationValue | null>(null);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setValue(null);
        onOpenChange(next);
      }}
    >
      <DialogContent className="max-h-[80dvh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Choose location</DialogTitle>
        </DialogHeader>
        <AtlasLocationPicker
          value={value}
          optional
          label="Search"
          onChange={setValue}
          onSelected={(next) => {
            onSelect({
              locationId: next.locationId,
              label: next.label,
            });
            onOpenChange(false);
            setValue(null);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
