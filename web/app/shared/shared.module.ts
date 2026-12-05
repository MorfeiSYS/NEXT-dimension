import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { TranslatePipe } from "@ngx-translate/core";
import { NgbModule } from "@ng-bootstrap/ng-bootstrap";
import { FontAwesomeModule } from "@fortawesome/angular-fontawesome";
import { UiSwitchModule } from "ngx-ui-switch";
import { CKEditorModule } from "@ckeditor/ckeditor5-angular";

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        TranslatePipe,
        NgbModule,
        FontAwesomeModule,
        UiSwitchModule,
        CKEditorModule,
    ],
    exports: [
        CommonModule,
        FormsModule,
        TranslatePipe,
        NgbModule,
        FontAwesomeModule,
        UiSwitchModule,
        CKEditorModule,
    ],
})
export class SharedModule {}