import { Component, ChangeDetectionStrategy } from "@angular/core";
import { SessionStorage } from "../shared/SessionStorage";

@Component({
    standalone: false,
    selector: "my-element",
    templateUrl: "./element.component.html",
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ["./element.component.scss"],
})
export class ElementComponent {
    constructor() {}

    public isAdmin(): boolean {
        return SessionStorage.isAdmin;
    }
}
