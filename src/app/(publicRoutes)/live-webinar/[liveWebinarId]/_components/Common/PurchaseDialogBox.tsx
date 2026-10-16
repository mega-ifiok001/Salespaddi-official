'use client';

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ClientProduct } from '@/lib/type';
import React from 'react';
import Image from 'next/image';
import { Loader2 } from 'lucide-react';
import { usePurchase } from './usePurchase';

type Props = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  product?: ClientProduct | null;
  /** Attendee id of the buyer. Leave empty to ask for name + email. */
  userId?: string;
  webinarId: string;
};

const PurchaseDialogBox = ({
  open,
  onOpenChange,
  product,
  userId,
  webinarId,
}: Props) => {
  const purchase = usePurchase({
    product,
    userId,
    webinarId,
    onDone: () => onOpenChange?.(false),
  });

  if (!product && open) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md bg-card text-card-foreground border-border">
          <DialogHeader>
            <DialogTitle className="text-lg font-medium">
              Purchase Product
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground mt-3">
              Product details could not be loaded.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose className="mr-2">Close</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-card text-card-foreground border-border">
        <DialogHeader>
          <DialogTitle className="text-lg font-medium">
            Product Details
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground mt-3">
            Review the product details before continuing to secure checkout.
          </DialogDescription>
        </DialogHeader>

        {product && (
          <div className="flex items-center space-x-4 py-4">
            <div className="w-20 h-20 flex-shrink-0 bg-muted rounded-md overflow-hidden relative">
              {product.image ? (
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground text-xs">
                  No Image
                </div>
              )}
            </div>
            <div className="flex-1 space-y-1">
              <h3 className="text-base font-semibold">{product.name}</h3>
              <p className="text-sm text-muted-foreground line-clamp-2">
                {product.description}
              </p>
              <div className="text-base font-bold text-primary">
                {typeof product.price === 'number'
                  ? product.price.toFixed(2)
                  : 'N/A'}{' '}
                {product.currency}
              </div>
            </div>
          </div>
        )}

        {purchase.needsDetails && (
          <div className="space-y-2">
            <Input
              placeholder="Your name"
              value={purchase.name}
              onChange={(e) => purchase.setName(e.target.value)}
            />
            <Input
              type="email"
              placeholder="Your email"
              value={purchase.email}
              onChange={(e) => purchase.setEmail(e.target.value)}
            />
          </div>
        )}

        <DialogFooter className="flex flex-row justify-end items-center mt-4 sm:mt-0">
          <DialogClose asChild>
            <Button type="button" variant="secondary" disabled={purchase.loading}>
              Cancel
            </Button>
          </DialogClose>
          <Button
            onClick={purchase.startPurchase}
            disabled={purchase.loading || !product}
          >
            {purchase.loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Please wait...
              </>
            ) : (
              'Purchase'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>

      <Dialog open={purchase.showDemo} onOpenChange={purchase.setShowDemo}>
        <DialogContent className="sm:max-w-[425px] bg-card text-card-foreground border-border">
          <DialogHeader>
            <DialogTitle className="text-lg font-medium">
              Demo purchase
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground mt-3">
              This host is using a demo account, so no payment will be taken.
              Continuing records a simulated purchase of &quot;
              {product?.name || 'this product'}&quot;.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex flex-row justify-end items-center mt-4 sm:mt-0">
            <DialogClose asChild>
              <Button type="button" variant="secondary" disabled={purchase.loading}>
                Cancel
              </Button>
            </DialogClose>
            <Button onClick={purchase.confirmDemo} disabled={purchase.loading}>
              {purchase.loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                'Continue (demo)'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
};

export default PurchaseDialogBox;
