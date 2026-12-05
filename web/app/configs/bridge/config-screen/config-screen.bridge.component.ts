import { Component, ContentChild, Input, TemplateRef, ChangeDetectionStrategy } from "@angular/core";
import { BridgeComponent } from "../bridge.component";

@Component({
    standalone: false,
    selector: "my-bridge-config",
    templateUrl: "config-screen.bridge.component.html",
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ["config-screen.bridge.component.scss"],
})
export class ConfigScreenBridgeComponent {
    @Input() bridgeComponent: BridgeComponent<any>;
    @ContentChild(TemplateRef, { static: false })
    bridgeParamsTemplate: TemplateRef<any>;

    constructor() {}
}
