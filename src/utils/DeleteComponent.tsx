import { useState } from "react";
import { Trash, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { toast } from "@/components/ui/toast";

interface DeleteComponentProps {
  title?: string;
  itemName?: string;
  onDelete: () => Promise<void> | void;
  successMessage?: string;
  errorMessage?: string;
}

function DeleteComponent({
  title = "Delete item",
  itemName,
  onDelete,
  successMessage = "Item deleted successfully",
  errorMessage = "Failed to delete item",
}: DeleteComponentProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    try {
      setLoading(true);

      await onDelete();

      toast.add({
        title: "Deleted successfully",
        description: successMessage,
        type: "success",
      });

      setOpen(false);
    } catch (error) {
      const message =
        typeof error === "string"
          ? error
          : error instanceof Error
          ? error.message
          : errorMessage;

      toast.add({
        title: "Delete failed",
        description: message,
        type: "error",
      });

      console.error("Delete error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger>
        <Button
          size="icon"
          className="
            bg-secondary
            text-red-500
            border border-muted
            hover:bg-red-500/10
            hover:text-red-400
            cursor-pointer
            transition-all
            duration-300
          ">
          <Trash />
        </Button>
      </DialogTrigger>

      <DialogContent
        className="
          bg-secondary
          text-foreground
          border border-muted
          shadow-2xl
          sm:max-w-[430px]
        ">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div
              className="
                flex items-center justify-center
                size-10
                rounded-full
                bg-red-500/10
                text-red-500
              ">
              <TriangleAlert size={20} />
            </div>

            <DialogTitle className="text-foreground text-lg">
              {title}
            </DialogTitle>
          </div>
        </DialogHeader>

        <div className="py-4">
          <p className="text-sm text-secondary-foreground leading-6">
            Are you sure you want to delete{" "}
            {itemName && (
              <span className="font-semibold text-foreground">
                "{itemName}"
              </span>
            )}
            ?
          </p>

          <div
            className="
              mt-4
              rounded-lg
              border border-red-500/20
              bg-red-500/5
              px-4 py-3
            ">
            <p className="text-sm text-red-400">
              This action cannot be undone.
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            type="button"
            onClick={() => setOpen(false)}
            disabled={loading}
            className="
              bg-muted
              text-foreground
              hover:bg-muted/70
              border border-muted
              cursor-pointer
            ">
            Cancel
          </Button>

          <Button
            type="button"
            onClick={handleDelete}
            disabled={loading}
            className="
              bg-red-600
              text-white
              hover:bg-red-700
              cursor-pointer
              min-w-[90px]
              disabled:opacity-50
            ">
            {loading ? "Deleting..." : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default DeleteComponent;
