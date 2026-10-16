'use client';

import React, { useState } from 'react';
import { ClientProduct, WebinarWithPresenter } from '@/lib/type';
import { CtaTypeEnum } from '@prisma/client';
import { PlayCircle, Tag } from 'lucide-react';
import PurchaseDialogBox from '../Common/PurchaseDialogBox';
import { Button } from '@/components/ui/button';

type Props = {
  webinar: WebinarWithPresenter;
  product?: ClientProduct | null;
};

/**
 * On-demand replay of an ended webinar with the webinar's CTA auto-attached.
 * Stream recordings are HLS (.m3u8) playlists, so we prefer a <video> tag for
 * direct mp4s and fall back to an HLS iframe/player link otherwise.
 */
const ReplayPlayer = ({ webinar, product }: Props) => {
  const [purchaseOpen, setPurchaseOpen] = useState(false);
  const recordingUrl = webinar.recordingUrl as string;

  const isHls = recordingUrl.includes('.m3u8');
  const isDirectVideo = /\.(mp4|webm|mov)(\?|$)/i.test(recordingUrl);

  return (
    <div className="w-full h-full overflow-y-auto bg-background">
      <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-widest text-sage">
            Replay · {webinar.title}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-primary">
            {webinar.title}
          </h1>
          {webinar.description && (
            <p className="text-sm text-muted-foreground">
              {webinar.description}
            </p>
          )}
        </div>

        {/* Player */}
        <div className="w-full aspect-video rounded-2xl overflow-hidden border border-border bg-black relative">
          {isDirectVideo ? (
            <video
              src={recordingUrl}
              controls
              playsInline
              className="w-full h-full"
            />
          ) : isHls ? (
            // HLS requires a player — use a native attempt then fall back to link.
            <div className="w-full h-full flex flex-col items-center justify-center gap-4 text-white p-6 text-center">
              <PlayCircle size={56} className="text-sage" />
              <p className="text-sm text-white/70 max-w-md">
                Your browser may not play this recording directly. Open the
                recording in a new tab to watch it.
              </p>
              <a
                href={recordingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 bg-sage hover:bg-sage/90 text-white font-semibold rounded-xl transition-colors"
              >
                Open Recording
              </a>
            </div>
          ) : (
            <iframe
              src={recordingUrl}
              title={`${webinar.title} replay`}
              className="w-full h-full"
              allow="autoplay; fullscreen"
            />
          )}
        </div>

        {/* Evergreen CTA — auto-attached to every replay */}
        {webinar.ctaType === CtaTypeEnum.BUY_NOW && product && (
          <div className="rounded-2xl border border-sage/20 bg-sage/5 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-sage/10">
                <Tag size={20} className="text-sage" />
              </div>
              <div>
                <p className="font-semibold text-primary">
                  {webinar.ctaLabel || 'Special Offer'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {product.name} ·{' '}
                  {typeof product.price === 'number'
                    ? product.price.toFixed(2)
                    : product.price}{' '}
                  {product.currency}
                </p>
              </div>
            </div>
            <Button
              onClick={() => setPurchaseOpen(true)}
              className="bg-sage hover:bg-sage/90 text-white font-semibold"
            >
              Get Instant Access
            </Button>
          </div>
        )}

        {webinar.ctaType === CtaTypeEnum.BOOK_A_CALL && (
          <div className="rounded-2xl border border-sage/20 bg-sage/5 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-primary">
                {webinar.ctaLabel || 'Book a Call'}
              </p>
              <p className="text-sm text-muted-foreground">
                Loved the session? Talk to our team about working together.
              </p>
            </div>
            <a
              href={`mailto:${webinar.presenter.email}?subject=Call request after replaying "${webinar.title}"`}
              className="px-6 py-3 bg-sage hover:bg-sage/90 text-white font-semibold rounded-xl transition-colors"
            >
              Book a Call
            </a>
          </div>
        )}
      </div>

      {purchaseOpen && product && (
        <PurchaseDialogBox
          open={purchaseOpen}
          onOpenChange={setPurchaseOpen}
          product={product}
          webinarId={webinar.id}
        />
      )}
    </div>
  );
};

export default ReplayPlayer;