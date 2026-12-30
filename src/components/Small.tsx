import { t } from '../i18n';
import { Dialog } from './Dialog';
export function Confirm({ count, onYes, onNo }: { count: number; onYes(): void; onNo(): void }) {
  return <Dialog label={t.opening.confirmTitle} className="small-dialog" onClose={onNo}><div className="small-in"><h2>{t.opening.confirmTitle}</h2><p>{t.opening.confirmBody(count)}</p><div className="actions"><button type="button" className="primary" onClick={onNo}>{t.opening.confirmNo}</button><button type="button" className="secondary" onClick={onYes}>{t.opening.confirmYes}</button></div></div></Dialog>;
}
export function Consent({ onAnswer }: { onAnswer(yes: boolean): void }) {
  return <aside className="consent"><p>{t.consent.text}</p><div className="actions row"><button type="button" className="secondary" onClick={() => onAnswer(false)}>{t.consent.no}</button><button type="button" className="secondary" onClick={() => onAnswer(true)}>{t.consent.yes}</button></div></aside>;
}
