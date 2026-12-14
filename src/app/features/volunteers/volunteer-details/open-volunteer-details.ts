import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { VolunteerDetails } from './volunteer-details';
import { VolunteerDetailsData } from './volunteer-details-data';

/** Opens the volunteer details dialog with the same size from every page that shows it. */
export function openVolunteerDetails(
  dialog: MatDialog,
  volunteerCode: number,
): MatDialogRef<VolunteerDetails> {
  const data: VolunteerDetailsData = { volunteerCode };
  return dialog.open(VolunteerDetails, { width: '800px', height: '600px', data });
}
