import { useMemo } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import { usePortfolio } from '../../store/PortfolioContext';
import { pick } from '../../hooks/usePageCopy';
import CaseDetail from './CaseDetail';

interface ServiceDetailProps {
  serviceId: string;
  onBack: () => void;
  onNavContact: () => void;
}

export default function ServiceDetail({ serviceId, onBack, onNavContact }: ServiceDetailProps) {
  const { t } = useLang();
  const { data } = usePortfolio();
  const ccase = data.copy.case;
  const back = pick(ccase.back, t.case.back);
  const aboutService = ccase.aboutService || t.case.aboutService;
  const contribution = ccase.contribution || t.case.contribution;
  const label = data.copy.pages.services.label || t.servicesPage.label;
  const ctaLink = data.copy.contactPage.ctaLink || t.contactPage.ctaLink;

  const service = useMemo(() => data.services.find((s) => s.id === serviceId) ?? null, [data.services, serviceId]);

  return (
    <CaseDetail
      found={Boolean(service)}
      back={back}
      kicker={label}
      title={service?.title ?? '-'}
      media={service ? { mode: 'auto', src: service.src, thumb: service.thumb, type: service.type } : { mode: 'none' }}
      descLabel={aboutService}
      desc={service?.description ?? ''}
      body={service?.process}
      processLabel={contribution}
      ctaLabel={ctaLink}
      onBack={onBack}
      onNavContact={onNavContact}
    />
  );
}