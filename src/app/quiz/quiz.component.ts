import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Language } from '../app.component';

@Component({
  selector: 'app-quiz',
  templateUrl: './quiz.component.html',
  styleUrls: ['./quiz.component.css']
})
export class QuizComponent implements OnInit {

  @Input() selected_lang = Language.NONE
  @Input() selected_topic = -1

  @Output() quitEE: EventEmitter<boolean> = new EventEmitter();

  words_in_quiz: number = 1;

  quiz_state = -1

  curr_rec = -1;

  cont_tlumaczenie = ""
  cont_czas_pos = ""
  cont_par_pas = ""

  data_headings : string[] = []
  data_types : any[] = []
  data_choice_options : string[][] = []
  data_summary: number[] = []

  data_table : any[] = []
  data_table_n = 0
  
  constructor(private http: HttpClient) {  
  }

  async ngOnInit(){
    let csv = this.selectCSV(this.selected_lang, this.selected_topic)
    if ( csv === '' ){
      alert("Error!")
      this.quitEE.emit()
    }
    this.loadDataFromCSV(csv)
    await new Promise(f => setTimeout(f, 100));
    if ( this.data_table_n < 2 ){
      alert("Error!")
      this.quitEE.emit()
    }
    this.words_in_quiz = 25
  }

  startQuiz(n: number){
    this.data_table = this.shuffleArray(this.data_table, this.data_table_n).slice(0,n)
    this.data_table_n = this.data_table.length
    this.curr_rec = 0;
    this.quiz_state = 0;
  }

  selectCSV(lang: Language, topic: number): string{
    console.log(lang, topic)
    if ( lang === Language.ITALIAN ){
      if ( topic === 0 ){
        return 'assets/it.czasowniki.csv'
      }
    }
    else if ( lang === Language.GERMAN ){
      if ( topic === 0 ){
        return 'assets/de.100czasownikow.csv'
      }
    }
    return ''
  }

  loadDataFromCSV(path: string){

    this.http.get(path, {responseType: 'text'})
    .subscribe(
        data => {
            let csvToRowArray = data.split("\n");
            let typeElements : string[] = csvToRowArray[0].split(';')
            for ( let t of typeElements ){
              if ( t.match("^word$") ){
                this.data_types.push(t)
                this.data_headings.push(t)
                this.data_choice_options.push([])
                this.data_summary.push(0)
              }
              else if ( t.startsWith("text:") ){
                this.data_types.push(t.split(':')[0])
                this.data_headings.push(t.split(':')[1])
                this.data_choice_options.push([])
                this.data_summary.push(0)
              }
              else if ( t.startsWith("choice:") ){
                this.data_types.push(t.split(':')[0])
                this.data_headings.push(t.split(':')[1])
                let opt = t.split(':')[2].split('/')
                this.data_choice_options.push(opt)
                this.data_summary.push(0)
              }
            }
            for (let index = 1; index < csvToRowArray.length; index++) {
              let row : string = csvToRowArray[index]
              let elements : string[] = row.split(';')
              
              let question = new Map()
              for ( let i =0; i<this.data_types.length; i++ ){
                question.set(i,elements[i])
              }
              this.data_table.push(question)
                this.data_table_n++;
            }
            },
        error => {
            console.log("CSV "+error);
        }

      );
  }

  shuffleArray(array : Record[], n: number) {
    var m = n, t, i;
    
    while (m) {    
      i = Math.floor(Math.random() * m--);
      t = array[m];
      array[m] = array[i];
      array[i] = t;
    }
 
    return array;
  
  }

  getCurrProgress(){
    return (this.curr_rec+1) + "/" + this.data_table_n
  }

  getCurrRecTrans(){
    return ( this.data_table[this.curr_rec] ) ? this.data_table[this.curr_rec].get(0) : ""
  }

  setWords(s: string){
    this.words_in_quiz = parseInt(s)
  }

  nextRecord(){
    if ( this.curr_rec < this.data_table_n -1 ){
      for ( let i=1; i<this.data_types.length; i++ ){
        if ( this.data_types[i] === "text" ){
          (document.getElementById("input-"+i) as HTMLInputElement)!.value = "";
          (document.getElementById("input-"+i+"-corr") as HTMLInputElement)!.innerHTML = "";
        }
        else if ( this.data_types[i] === "choice" ){

          for ( let ii=0; ii< this.data_choice_options[i].length; ii++ ){
            (document.getElementById("input-"+i+"-"+ii) as HTMLInputElement)!.checked = false;
          }          
          (document.getElementById("input-"+i+"-corr") as HTMLInputElement)!.innerHTML = "";
        }
      }
      this.curr_rec++
    }
    else{
      this.summarrize()
    }
  }

  checkAns(){
    let world_correct = true;
    for ( let i=1; i<this.data_types.length; i++ ){
      if ( this.data_types[i] === "text" ){
        let ans_got = (document.getElementById("input-"+i) as HTMLInputElement)!.value;
        let ans_expected = this.data_table[this.curr_rec].get(i);

        let ans_corr = ( ans_got === ans_expected ) as boolean 
        
        let elem = document.getElementById("input-"+i+"-corr") as HTMLInputElement
        elem!.innerHTML = ans_expected;
        elem.style.color = ( ans_corr ? "lightgreen" : "red" );

        if ( ans_corr ){
          this.data_summary[i] += 1
        }
        else{
          world_correct = false
        }
      }
      else if ( this.data_types[i] === "choice" ){
        let ans_got = []
        for ( let ii=0; ii< this.data_choice_options[i].length; ii++ ){
          let ans_chosen = (document.getElementById("input-"+i+"-"+ii) as HTMLInputElement)!.checked;
          if ( ans_chosen ){
            ans_got.push(this.data_choice_options[i][ii])
          }
        }          
        ans_got.sort()
        let ans_expected = this.data_table[this.curr_rec].get(i).split('/').sort()
        
        let ans_corr = ans_got.length === ans_expected.length
        for ( let j=0; ans_corr && j<ans_expected.length; j++){
          if ( ans_got[j] !== ans_expected[j] ){
            ans_corr = false;
          }
        }

        let elem = document.getElementById("input-"+i+"-corr") as HTMLInputElement
        elem!.innerHTML = ans_expected;
        elem.style.color = ( ans_corr ? "lightgreen" : "red" );

        if ( ans_corr ){
          this.data_summary[i] += 1
        }
        else{
          world_correct = false
        }
      }
    }
    if ( world_correct ){
      this.data_summary[0] += 1
    }
  }

  summarrize(){
    this.quiz_state = 1
  }

}

interface Record {
  translation : string;
  word : string;
  cza_pos : string;
  par_pass : string;
}