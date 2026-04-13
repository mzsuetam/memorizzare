import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  selected_cat : Category = Category.NONE;
  selected_topic : number = -1;

  public button_box_show : number = -1

  public buttonBoxShowFlip(cat: number){
    if ( this.button_box_show === cat ){
      this.button_box_show = -1
    }
    else{
      this.button_box_show = cat
    }
  }

  public openPanel(cat: number, topic: number){
    this.selected_cat = cat;
    this.selected_topic = topic;
  }

  resetLangAndTopic(){
    this.openPanel(-1,-1);
  }

}

export enum Category{
  NONE,
  ITALIAN,
  GERMAN,
  TOURISM,
  GEOGRAPHY,
}