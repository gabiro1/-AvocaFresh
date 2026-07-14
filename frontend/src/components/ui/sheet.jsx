import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils';

export const Sheet = Dialog.Root;
export const SheetTrigger = Dialog.Trigger;
export const SheetClose = Dialog.Close;

export function SheetContent({ children, className, ...props }) {
  return <Dialog.Portal>
    <Dialog.Overlay className="fixed inset-0 z-50 bg-black/45 data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
    <Dialog.Content className={cn('fixed inset-y-0 left-0 z-50 w-[min(20rem,calc(100vw-1rem))] border-r bg-background shadow-xl outline-none data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left', className)} {...props}>
      <Dialog.Title className="sr-only">Dashboard navigation</Dialog.Title>
      <Dialog.Description className="sr-only">Navigate between staff dashboard areas.</Dialog.Description>
      {children}
      <Dialog.Close className="absolute right-3 top-3 rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <X className="h-5 w-5" /><span className="sr-only">Close navigation</span>
      </Dialog.Close>
    </Dialog.Content>
  </Dialog.Portal>;
}
