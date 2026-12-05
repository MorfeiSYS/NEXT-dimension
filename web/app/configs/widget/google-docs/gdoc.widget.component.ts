import { WidgetComponent } from "../widget.component";
import { WIDGET_GOOGLE_DOCS } from "../../../shared/models/widget";
import { Component, ChangeDetectionStrategy } from "@angular/core";
import { TranslateService } from "@ngx-translate/core";

@Component({
    standalone: false,
    templateUrl: "gdoc.widget.component.html",
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ["gdoc.widget.component.scss"],
})
export class GoogleDocsWidgetConfigComponent extends WidgetComponent {
    constructor(public translate: TranslateService) {
        super(WIDGET_GOOGLE_DOCS, "Google Doc", "generic", translate , "googleDocs");
    }
}
