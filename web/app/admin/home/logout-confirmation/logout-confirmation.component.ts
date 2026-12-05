import { Component, ChangeDetectionStrategy } from "@angular/core";
import { NgbActiveModal } from "@ng-bootstrap/ng-bootstrap";

export interface LogoutConfirmationDialogContext {
}

@Component({
    standalone: false,
    templateUrl: "./logout-confirmation.component.html",
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ["./logout-confirmation.component.scss"],
})
export class AdminLogoutConfirmationDialogComponent {

    constructor(public modal: NgbActiveModal) {
    }
}
