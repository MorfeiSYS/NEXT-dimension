import { Component, ChangeDetectionStrategy } from "@angular/core";
import { TranslateService } from "@ngx-translate/core";
import { HttpClient } from "@angular/common/http";

@Component({
    standalone: false,
    selector: "my-app", // <my-app></my-app>
    templateUrl: "./app.component.html",
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ["./app.component.scss"],
})
export class AppComponent {
    constructor(public translate: TranslateService, public http: HttpClient) {
        translate.addLangs(["en", "de"]);
        translate.setFallbackLang("en");
        if (navigator.language === "de") {
            translate.use("de");
        } else {
            translate.use("en");
        }
    }
}
