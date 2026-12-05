import { Component, Input, OnInit, ChangeDetectionStrategy } from "@angular/core";
import { ANIMATION_FADE_IN_NOT_OUT } from "../../app.animations";

@Component({
    standalone: false,
    selector: "my-ibox",
    templateUrl: "./ibox.component.html",
    styleUrls: ["./ibox.component.scss"],
    changeDetection: ChangeDetectionStrategy.Eager,
    animations: [ANIMATION_FADE_IN_NOT_OUT],
})
export class IboxComponent implements OnInit {
    @Input() boxTitle: string;
    @Input() isCollapsible: boolean;
    @Input() defaultCollapsed: boolean;
    @Input() hasTitle = true;

    public collapsed = false;

    public ngOnInit(): void {
        this.collapsed = this.defaultCollapsed;
    }
}
