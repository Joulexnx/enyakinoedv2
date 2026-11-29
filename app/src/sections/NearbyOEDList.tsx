import { t } from '@/i18n';
import { motion } from 'framer-motion';
import type { OEDLocation } from '@/types';
import { OEDLocationCard } from '@/components/OEDLocationCard';

interface NearbyOEDListProps {
  oedLocations: OEDLocation[];
}

export function NearbyOEDList({
  oedLocations,
}: NearbyOEDListProps) {
  const displayedOEDs =
    oedLocations.slice(0, 5);

  return (
    <section
      id="nearby-oed"
      className="py-12 sm:py-16 bg-[var(--bg-card)] scroll-mt-24"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">

        <motion.div
          initial={{
            opacity: 0,
            y: 20,
          }}
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          viewport={{
            once: true,
          }}
          transition={{
            duration: 0.5,
            ease: [
              0.22,
              1,
              0.36,
              1,
            ] as [
              number,
              number,
              number,
              number
            ],
          }}
        >
          <p className="mb-2 text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--accent-red)]">{t("Liste")}</p>
          <h2 className="text-2xl sm:text-[1.9rem] font-extrabold leading-tight tracking-[-0.02em] text-[var(--text-primary)]">
            {t("Yakınımdaki OED'ler")}
          </h2>

          <p className="text-sm sm:text-base text-[var(--text-muted)] mt-1.5">
            {t("Size en yakın cihazlar sıralı olarak listeleniyor")}
          </p>
        </motion.div>

        <div className="mt-6 flex flex-col gap-3 max-h-[480px] overflow-y-auto custom-scrollbar pr-1">
          {displayedOEDs.map(
            (oed, index) => (
              <OEDLocationCard
                key={oed.id}
                oed={oed}
                index={index}
              />
            )
          )}
        </div>
      </div>
    </section>
  );
}