import { INVITATION_COVERS, invitationCover } from '../../shared/invitation-covers';
import Artwork from './Artwork';

export default function InvitationCoverPicker({ value = 'auto', title = '', onChange }) {
  const automatic = invitationCover({ title });
  return <details className="gp-cover-picker">
    <summary><span>Invitation illustration<small>{value === 'auto' ? `Automatic: ${automatic.label}` : INVITATION_COVERS.find(cover => cover.id === value)?.label}</small></span></summary>
    <p className="gp-field-note">Choose a simple illustration, or keep the invitation text only. Your choice is saved with the published invitation.</p>
    <div className="gp-cover-options" role="group" aria-label="Invitation illustration">
      <button type="button" className={value === 'auto' ? 'is-selected' : ''} aria-pressed={value === 'auto'} onClick={() => onChange('auto')}><span className="gp-cover-auto">↻</span><b>Match the plan</b></button>
      {INVITATION_COVERS.map(cover => <button key={cover.id} type="button" className={value === cover.id ? 'is-selected' : ''} aria-pressed={value === cover.id} onClick={() => onChange(cover.id)}>
        {cover.image ? <Artwork src={`/images/${cover.image}`} alt="" sizes="120px" /> : <span className="gp-cover-auto">Aa</span>}<b>{cover.label}</b>
      </button>)}
    </div>
  </details>;
}
