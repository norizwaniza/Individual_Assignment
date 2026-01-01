import { Component, OnInit, NgZone, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { supabase } from './connection'; 

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class AppComponent implements OnInit {
  messages: any[] = [];
  newMessage: string = ''; // Correct variable name for [(ngModel)]
  currentUser: any = null;
  isLoading: boolean = true; 

  constructor(private ngZone: NgZone, private cdr: ChangeDetectorRef) {}

  async ngOnInit() {
    // Check session on startup
    const { data: { session } } = await supabase.auth.getSession();
    
    this.ngZone.run(() => {
      if (session) {
        this.currentUser = session.user;
        this.fetchMessages();
      } else {
        this.currentUser = null;
      }
      this.isLoading = false;
      this.cdr.detectChanges();
    });

    // Handle the redirect after choosing email
    supabase.auth.onAuthStateChange((_event, session) => {
      this.ngZone.run(() => {
        this.currentUser = session?.user ?? null;
        if (this.currentUser) {
          this.fetchMessages();
        }
        this.isLoading = false;
        this.cdr.detectChanges();
      });
    });

    this.initRealtime();
  }

  async loginWithGoogle() {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin }
    });
  }

  async logout() {
    await supabase.auth.signOut();
    this.currentUser = null;
    this.cdr.detectChanges();
    window.location.reload();
  }

  async fetchMessages() {
    const { data } = await supabase.from('messages').select('*').order('created_at', { ascending: true });
    this.messages = data || [];
    this.cdr.detectChanges();
  }

  async sendMessage() {
    if (!this.newMessage.trim() || !this.currentUser) return;
    await supabase.from('messages').insert([{ 
      content: this.newMessage, 
      sender_email: this.currentUser.email 
    }]);
    this.newMessage = '';
    this.cdr.detectChanges();
  }

  initRealtime() {
    supabase.channel('chat').on('postgres_changes', { 
      event: '*', schema: 'public', table: 'messages' 
    }, () => this.fetchMessages()).subscribe();
  }
}