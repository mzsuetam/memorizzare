import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  selected_lang : Language = Language.NONE;
  selected_topic : number = -1;

  public button_box_show : number = -1

  public buttonBoxShowFlip(lang: number){
    if ( this.button_box_show === lang ){
      this.button_box_show = -1
    }
    else{
      this.button_box_show = lang
    }
  }

  public openPanel(lang: number, topic: number){
    this.selected_lang = lang;
    this.selected_topic = topic;
  }

  resetLangAndTopic(){
    this.openPanel(-1,-1);
  }

}

export enum Language{
  NONE,
  ITALIAN,
  GERMAN
}