import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders } from "@angular/common/http";

@Component({
  selector: 'app-czasowniki',
  templateUrl: './czasowniki.component.html',
  styleUrls: ['./czasowniki.component.css']
})
export class CzasownikiComponent implements OnInit {
  curr_rec = -1;

  cont_tlumaczenie = ""
  cont_czas_pos = ""
  cont_par_pas = ""

  data_table : Record[] = [] as Record[]
  data_table_n = 0
  
  constructor(private http: HttpClient) {
    
    this.http.get('assets/data.csv', {responseType: 'text'})
    .subscribe(
        data => {
            let csvToRowArray = data.split("\n");
            for (let index = 0; index < csvToRowArray.length; index++) {
              let row : string = csvToRowArray[index]
              let elements : string[] = row.split(';')
              
              this.data_table.push(
                {
                  translation : elements[1],
                  word : elements[0],
                  cza_pos : elements[2],
                  par_pass : elements[3]
                } as Record )
                this.data_table_n++;
              }
            },
        error => {
            console.log("CSV "+error);
        }

      );
      
  }

  async ngOnInit(){
    await new Promise(f => setTimeout(f, 100));
    
    this.data_table = this.shuffleArray(this.data_table, this.data_table_n)

    this.curr_rec = 0;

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
    return ( this.data_table[this.curr_rec] ) ? this.data_table[this.curr_rec].translation : ""
  }

  nextRecord(){
    if ( this.curr_rec < this.data_table_n -1 ){
      this.curr_rec++
      (document.getElementById("cont-tlumaczenie") as HTMLInputElement)!.value = "";
      (document.getElementById("cont-czas-pos-a") as HTMLInputElement)!.checked = false;
      (document.getElementById("cont-czas-pos-e") as HTMLInputElement)!.checked = false;
      (document.getElementById("cont-par-pas") as HTMLInputElement)!.value = "";
      document.getElementById("cont-tlumaczenie-corr")!.innerHTML = "";
      document.getElementById("cont-czas-pos-corr")!.innerHTML = "";
      document.getElementById("cont-par-pas-corr")!.innerHTML = "";
      
    }
  }

  checkAns(){
    let tlumaczenie = (document.getElementById("cont-tlumaczenie") as HTMLInputElement)!.value;
    let czas_pos_a = (document.getElementById("cont-czas-pos-a") as HTMLInputElement)!.checked;
    let czas_pos_b = (document.getElementById("cont-czas-pos-e") as HTMLInputElement)!.checked;
    let par_pas = (document.getElementById("cont-par-pas") as HTMLInputElement)!.value;    

    document.getElementById("cont-tlumaczenie-corr")!.innerHTML = this.data_table[this.curr_rec].word
    document.getElementById("cont-czas-pos-corr")!.innerHTML = this.data_table[this.curr_rec].cza_pos
    document.getElementById("cont-par-pas-corr")!.innerHTML = this.data_table[this.curr_rec].par_pass

    let cza_pos_corr = this.data_table[this.curr_rec].cza_pos
    let czas_pos_a_corr = cza_pos_corr.search("avere") != -1 ? true : false
    let czas_pos_b_corr = cza_pos_corr.search("essere") != -1 ? true : false
    let cza_pos_a_ok = czas_pos_a_corr ? czas_pos_a : !czas_pos_a 
    let cza_pos_b_ok = czas_pos_b_corr ? czas_pos_b : !czas_pos_b
    let cza_pos_ok = cza_pos_a_ok && cza_pos_b_ok

    document.getElementById("cont-tlumaczenie-corr")!.style.color = ( tlumaczenie.toLowerCase() == this.data_table[this.curr_rec].word.toLowerCase() ? "lightgreen" : "red" )
    document.getElementById("cont-czas-pos-corr")!.style.color = ( cza_pos_ok ? "lightgreen" : "red" )
    document.getElementById("cont-par-pas-corr")!.style.color = ( par_pas.toLowerCase() == this.data_table[this.curr_rec].par_pass.toLowerCase() ? "lightgreen" : "red" )
  }


}

interface Record {
  translation : string;
  word : string;
  cza_pos : string;
  par_pass : string;
}
