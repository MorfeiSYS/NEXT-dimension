import { Component, ChangeDetectionStrategy } from "@angular/core";
import { NgbActiveModal } from "@ng-bootstrap/ng-bootstrap";

export interface CannotUnbridgeDialogContext {
}

@Component({
    standalone: false,
    templateUrl: "./cannot-unbridge.component.html",
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ["./cannot-unbridge.component.scss"],
})
export class TelegramCannotUnbridgeComponent {

    constructor(public modal: NgbActiveModal) {
    }
}
