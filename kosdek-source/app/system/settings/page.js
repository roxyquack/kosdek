import { Save } from 'lucide-react';
import { saveSettings } from '@/app/actions/system';
import { ActionForm, SubmitButton } from '@/app/ui/form';
import { requireRole } from '@/lib/auth';
import { getCampus } from '@/lib/data';

export default async function SettingsPage() {
  await requireRole('SYSTEM_TEAM', '/system/settings');
  const campus = await getCampus();
  return <section className="dashboard-panel padded settings-panel">
    <h2>Campus & listing settings</h2>
    <ActionForm action={saveSettings}>
      <label>Campus name<input name="Campus name" defaultValue={campus.campusName} required maxLength={120} /></label>
      <div className="form-columns">
        <label>Campus abbreviation<input name="Campus abbreviation" defaultValue={campus.campusShortName} required maxLength={24} /></label>
        <label>Campus area<input name="Campus area" defaultValue={campus.campusArea} required maxLength={60} /></label>
      </div>
      <div className="form-columns">
        <label>Campus latitude<input type="number" name="Campus latitude" defaultValue={campus.campusLat} required step="any" min="-90" max="90" /></label>
        <label>Campus longitude<input type="number" name="Campus longitude" defaultValue={campus.campusLng} required step="any" min="-180" max="180" /></label>
      </div>
      <label>Stale threshold (days)<input type="number" name="Stale threshold" defaultValue={campus.staleThresholdDays} min="1" max="3650" required /></label>
      <div className="form-columns">
        <label>Facility tags <small>One per line</small><textarea name="Facility tags" defaultValue={campus.utilityTags.join('\n')} rows={9} maxLength={1500} /></label>
        <label>House rule tags <small>One per line</small><textarea name="House rule tags" defaultValue={campus.ruleTags.join('\n')} rows={9} maxLength={1500} /></label>
      </div>
      <SubmitButton variant="lime"><Save size={17} /> Save settings</SubmitButton>
    </ActionForm>
  </section>;
}
