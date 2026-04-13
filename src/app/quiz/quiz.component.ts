import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Category } from '../app.component';

@Component({
  selector: 'app-quiz',
  templateUrl: './quiz.component.html',
  styleUrls: ['./quiz.component.css']
})

export class QuizComponent implements OnInit {
  @Input() selected_cat = Category.NONE;
  @Input() selected_topic = -1;

  @Output() quitEE: EventEmitter<boolean> = new EventEmitter();

  words_in_quiz: number = 1;
  quiz_state = -1;
  curr_rec = -1;
  cont_tlumaczenie = "";
  cont_czas_pos = "";
  cont_par_pas = "";
  data_headings: string[] = [];
  data_types: any[] = [];
  data_choice_options: string[][] = [];
  data_summary: number[] = [];
  // Each entry: { question: Map, abcOptions: { [colIdx: number]: string[] } }
  data_table: { question: Map<number, string>, abcOptions?: { [colIdx: number]: string[] } }[] = [];
  data_table_n = 0;

  constructor(private http: HttpClient) {  }

  async ngOnInit(){
    
    let csv = this.selectCSV(this.selected_cat, this.selected_topic)
    if ( csv === '' ){
      alert("Error! (q1)")
      this.quitEE.emit()
    }
    this.loadDataFromCSV(csv)
    await new Promise(f => setTimeout(f, 100));
    if ( this.data_table_n < 2 ){
        alert("Error! (q2)")
        this.quitEE.emit()
    }
    this.words_in_quiz = this.data_table_n < 25 ? this.data_table_n : 25
  }

  startQuiz(n: number){
    this.data_table = this.shuffleArray(this.data_table, this.data_table_n).slice(0,n)
    this.data_table_n = this.data_table.length
    this.curr_rec = 0;
    this.quiz_state = 0;
}

selectCSV(cat: Category, topic: number): string{
  let category_map = new Map<Category, Map<number, string>>();
  let italian_topics_map = new Map<number, string>();
  let german_topics_map = new Map<number, string>();
  let tourism_topics_map = new Map<number, string>();
  let geography_topics_map = new Map<number, string>();

  italian_topics_map.set(0, 'assets/it.czasowniki.csv');
  category_map.set(Category.ITALIAN, italian_topics_map);

  german_topics_map.set(0, 'assets/de.100czasownikow.csv');
  category_map.set(Category.GERMAN, german_topics_map);

  tourism_topics_map.set(0, 'assets/tur.capitals.csv');
  category_map.set(Category.TOURISM, tourism_topics_map);

  // Add Geography
  geography_topics_map.set(0, 'assets/geo.ochrona-srodowiska-geograficznego.csv');
  category_map.set(Category.GEOGRAPHY, geography_topics_map);

  if (cat === Category.NONE) {
    return '';
  }
  return category_map.get(cat)?.get(topic) ?? '';
}

  loadDataFromCSV(path: string){
    this.http.get(path, {responseType: 'text'})
    .subscribe(
        data => {
            let csvToRowArray = data.split("\n");
            let typeElements : string[] = csvToRowArray[0].split(';');
            // Reset arrays
            this.data_types = [];
            this.data_headings = [];
            this.data_choice_options = [];
            this.data_summary = [];
            this.data_table = [];
            this.data_table_n = 0;

            // Detect abc columns
            let abcOtherIdx = -1, abcCorrectIdx = -1;
            for (let i = 0; i < typeElements.length; i++) {
              let t = typeElements[i];
              if (t.startsWith("word")) {
                if (t === "word") t = "word:Word";
                this.data_types.push(t.split(':')[0]);
                this.data_headings.push(t.split(':')[1]);
                this.data_choice_options.push([]);
                this.data_summary.push(0);
              } else if (t.startsWith("text:")) {
                this.data_types.push(t.split(':')[0]);
                this.data_headings.push(t.split(':')[1]);
                this.data_choice_options.push([]);
                this.data_summary.push(0);
              } else if (t.startsWith("choice:")) {
                this.data_types.push(t.split(':')[0]);
                this.data_headings.push(t.split(':')[1]);
                let opt = t.split(':')[2].split('/');
                this.data_choice_options.push(opt);
                this.data_summary.push(0);
              } else if (t.startsWith("abc:other")) {
                abcOtherIdx = i;
                this.data_types.push("abc");
                this.data_headings.push("Wybierz poprawną odpowiedź");
                this.data_choice_options.push([]);
                this.data_summary.push(0);
              } else if (t.startsWith("abc:correct")) {
                abcCorrectIdx = i;
                // Do not push new type, handled with abc:other
              }
            }

            for (let index = 1; index < csvToRowArray.length; index++) {
              let row: string = csvToRowArray[index];
              if (row === "") continue;
              let elements: string[] = row.split(';');
              let question = new Map();
              let abcOptions: { [colIdx: number]: string[] } = {};
              for (let i = 0; i < this.data_types.length; i++) {
                if (this.data_types[i] === "abc" && abcOtherIdx !== -1 && abcCorrectIdx !== -1) {
                  // Combine and shuffle options per question
                  let otherOpts = elements[abcOtherIdx].split('/').filter(x => x);
                  let correctOpt = elements[abcCorrectIdx];
                  let allOpts = [...otherOpts, correctOpt];
                  for (let j = allOpts.length - 1; j > 0; j--) {
                    const k = Math.floor(Math.random() * (j + 1));
                    [allOpts[j], allOpts[k]] = [allOpts[k], allOpts[j]];
                  }
                  abcOptions[i] = allOpts;
                  question.set(i, correctOpt);
                } else {
                  question.set(i, elements[i]);
                }
              }
              this.data_table.push({ question, abcOptions });
              this.data_table_n++;
            }
        },
        error => {
            console.log("CSV " + error);
        }
    );
  }

  shuffleArray<T>(array: T[], n: number): T[] {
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
    return ( this.data_table[this.curr_rec] ) ? (this.data_table[this.curr_rec].question.get(0) ?? "") : "";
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
        else if ( this.data_types[i] === "abc" ){
          const opts = this.data_table[this.curr_rec].abcOptions?.[i] ?? [];
          for ( let ii=0; ii< opts.length; ii++ ){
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
        let ans_expected = this.data_table[this.curr_rec].question.get(i) ?? "";
        let ans_corr = ( ans_got.toLowerCase() === ans_expected.toLowerCase() ) as boolean;
        let elem = document.getElementById("input-"+i+"-corr") as HTMLElement;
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
        let ans_expected_raw = this.data_table[this.curr_rec].question.get(i) ?? "";
        let ans_expected = ans_expected_raw.split('/').sort();
        let ans_corr = ans_got.length === ans_expected.length;
        for ( let j=0; ans_corr && j<ans_expected.length; j++){
          if ( ans_got[j] !== ans_expected[j] ){
            ans_corr = false;
          }
        }
        let elem = document.getElementById("input-"+i+"-corr") as HTMLElement;
        elem!.innerHTML = ans_expected_raw;
        elem.style.color = ( ans_corr ? "lightgreen" : "red" );
        if ( ans_corr ){
          this.data_summary[i] += 1
        }
        else{
          world_correct = false
        }
      }
      else if ( this.data_types[i] === "abc" ){
        let ans_got = null;
        const opts = this.data_table[this.curr_rec].abcOptions?.[i] ?? [];
        let correctIdx = -1;
        let ans_expected = this.data_table[this.curr_rec].question.get(i) ?? "";
        let selectedWrongIdx = -1;
        for ( let ii=0; ii< opts.length; ii++ ){
          if (opts[ii] === ans_expected) correctIdx = ii;
          let ans_chosen = (document.getElementById("input-"+i+"-"+ii) as HTMLInputElement)!.checked;
          if ( ans_chosen ){
            ans_got = opts[ii];
            if (opts[ii] !== ans_expected) selectedWrongIdx = ii;
          }
        }
        let ans_corr = (ans_got === ans_expected);
        let elem = document.getElementById("input-"+i+"-corr") as HTMLElement;
        elem!.innerHTML = ans_expected;
        elem.style.color = ( ans_corr ? "lightgreen" : "red" );
        // Colorize the correct label
        if (correctIdx !== -1) {
          const labelElem = document.querySelector(`label[for='input-${i}-${correctIdx}']`);
          if (labelElem) {
            const label = labelElem as HTMLElement;
            label.style.color = "lightgreen";
            label.style.fontWeight = "bold";
            label.style.marginTop = "8px";
          }
        }
        // Colorize the selected wrong label
        if (selectedWrongIdx !== -1) {
          const wrongLabelElem = document.querySelector(`label[for='input-${i}-${selectedWrongIdx}']`);
          if (wrongLabelElem) {
            (wrongLabelElem as HTMLElement).style.color = "red";
            (wrongLabelElem as HTMLElement).style.fontWeight = "bold";
          }
        }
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