import { Component, Input, OnInit, ViewChild, AfterViewInit, ChangeDetectorRef, OnChanges, SimpleChanges } from '@angular/core';
import { CommentService } from '../../../services/comment.service';
import { CommentModalComponent } from '../comment-modal/comment-modal.component';
import { CommonModule, formatDate } from '@angular/common';
import { SocketService } from '../../../../services/socket.service';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../../auth/service/auth.service';
import { ToastrService } from 'ngx-toastr';
import { TokenService } from '../../../../services/token.service';
import { WalletService } from '../../../../services/wallet.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-thread-revamp',
  standalone: true,
  imports: [CommonModule, CommentModalComponent, FormsModule],
  templateUrl: './thread-revamp.component.html',
  styleUrls: ['./thread-revamp.component.css']
})
export class ThreadRevampComponent implements OnInit {
  @Input() tokenAddress: string | null = null;
  @ViewChild(CommentModalComponent) commentModal!: CommentModalComponent;

  isModalOpen: boolean = false;
  comments: any[] = [];
  parentCommentId: string | null = null;
  currentUserId: string | null = null;
  walletAddress:any;
  creator_wallet_address: string | null = null;
  likesCount: number = 0;
  tokenDetails: any = null;
  followers: boolean = false;
  userId: any;
  size: string = '';
  replyTexts: { [key: string]: string } = {};
  isReplying: boolean = false

  constructor(
    private commentService: CommentService, 
    private socketService: SocketService,
    private cdr: ChangeDetectorRef,
    private router:Router,
    private authService: AuthService,
    private toastr: ToastrService,
    private tokenService: TokenService,
     private route: ActivatedRoute,
    private walletService: WalletService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.tokenAddress = params.get('id')
    this.walletAddress = localStorage.getItem('walletAddress')
    this.currentUserId = localStorage.getItem('userId');
    this.creator_wallet_address = localStorage.getItem('coin_creator')
    this.authService.walletAddress$.subscribe(address => {
      this.walletAddress = address; 
    });
    console.log('Thread component initialized with tokenAddress:', this.tokenAddress);
    if (this.tokenAddress) {
      this.loadComments();
      this.getTokenDetails();

      // Listen for new comments
      this.socketService.onCommentCreated().subscribe((newComment) => {
        if(newComment.populatedComment){
          this.comments.push(newComment.populatedComment);
        }else if(newComment.populatedReplyComment){
          this.comments.push(newComment.populatedReplyComment);
        }
       
      });

      this.socketService.onCommentLiked().subscribe((likeEvent) => {
        this.handleLikeEvent(likeEvent);
      });
    }
  })
  }

/**
 * Loads the list of comments for the current token address.
 * It fetches the comments from the server and updates the local comments array.
 * Also checks if the current user has liked each comment and updates the 'isLiked' property accordingly.
 */
loadComments() {
  if (this.tokenAddress) {
    this.commentService.getCommentList(this.tokenAddress).subscribe({
      next: (response) => {

        // Set the 'isLiked' property for each comment based on the current user's ID
        this.comments = response.data.map((comment: any) => ({
          ...comment,
          isLiked: comment.likes.includes(this.currentUserId), // Set initial like state
        }));
        this.cdr.detectChanges(); // Trigger UI update
      },
      error: (error) => console.log('Error fetching comments:', error),
    });
  }
}

postReply(parentCommentId: string) {
  if(this.isReplying) return
  this.isReplying = true
  this.walletAddress = localStorage.getItem('walletAddress');
  if (!this.walletAddress) {
    this.isReplying = false
    this.toastr.error('Please connect wallet');
    return;
  }

  // ✅ Get the reply text from [(ngModel)]
  const replyText = this.replyTexts[parentCommentId]?.trim();
  if (!replyText) {
    this.isReplying = false
    this.toastr.error('Enter your reply!');
    return;
  }

  // ✅ Use FormData because API expects "comment", not "text"
  const formData = new FormData();
  formData.append('comment', replyText);                     // required
  formData.append('coinAddress', this.tokenAddress || '');   // required
  formData.append('parentCommentId', parentCommentId);       // required for reply

  this.commentService.replyComment(this.walletAddress, formData).subscribe({
    next: (response: any) => {
      // find parent comment
      const parentComment = this.comments.find(c => c._id === parentCommentId);
      if (parentComment) {
        parentComment.replies = parentComment.replies || [];
        parentComment.replies.push(response.data); // push new reply
      }

      // clear input
      this.replyTexts[parentCommentId] = '';
      this.toastr.success('Reply posted!');
      this.cdr.detectChanges();
      this.isReplying = false
    },
    error: (err) => {
      this.isReplying = false
      console.error('Error posting reply:', err);
      this.toastr.error('Failed to post reply');
    }
  });
}


/**
 * Gets token details
 */
getTokenDetails() {

   this.userId = localStorage.getItem('userId');
  console.log('Fetching token details for address:', this.tokenAddress);
  if (this.tokenAddress) {
    this.tokenService.getToken(this.tokenAddress, this.userId, this.followers, this.size).subscribe({
      next: (response) => {
        console.log('Token data fetched:', response);
        if (response?.data?.tokenDetails) {
          this.tokenDetails = response.data.tokenDetails; // Assign tokenDetails
        } else {
          console.warn('tokenDetails not available in the API response.');
        }
      },
      error: (err) => {
        console.error('Error fetching token data:', err);
      }
    });
    
  }
}

/**
 * If the provided date is today's date, it returns the time in 'HH:mm:ss' format.
 * Otherwise, it returns the date and time in 'MMM d, y, HH:mm:ss' format.
 * @param dateString - The date string to format.
 * @returns The formatted date string.
 */
  formatCommentDate(dateString: string): string {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return 'Invalid Date';  // Return a fallback value if the date is invalid
    }
    const today = new Date();
    
    if (date.toDateString() === today.toDateString()) {
    // If today, only show hours, minutes, and seconds in 24-hour format
    return formatDate(date, 'HH:mm:ss', 'en-US');
    } else {
    // Otherwise, show full date and time in 24-hour format with seconds
    return formatDate(date, 'MMM d, y, HH:mm:ss', 'en-US');
    }
  }
  
  /**
   * Navigates to the profile page for the given wallet address.
   * @param walletAddres - The wallet address to navigate to.
   */
  navigateProfilePage(walletAddres:any){
    console.log('Navigating to profile page for:',walletAddres);
    this.router.navigate(['/profile',walletAddres]);
  }
  /**
   * Reloads the comments after a new comment is posted.
   */
  onCommentsPosted() {
    this.loadComments(); // Reload comments on new post
  }
  /**
   * Opens reply modal if there is a parent comment Id
   * @param parentId 
   */
  openReplyModal(parentId: string) {
    this.walletAddress = localStorage.getItem('walletAddress');
    if(!this.walletAddress){
      this.toastr.error('Please connect wallet');
      return;
    }
    console.log('Opening reply modal for comment ID:', parentId);
    this.parentCommentId = parentId;
    this.isModalOpen = true;
    this.cdr.detectChanges();

    if (this.commentModal) {
      this.commentModal.openForReply(parentId);
    } else {
      console.warn("CommentModalComponent is not yet initialized.");
    }
  }

  onModalClose() {
    this.isModalOpen = false;
  }

  /**
   * Toggles the like state of a comment.
   * @param comment - The comment object to toggle.
   */
  toggleLike(comment: any) {
     this.walletAddress = localStorage.getItem('walletAddress');
    if(!this.walletAddress){
      this.toastr.error('Please connect wallet');
      return;
    }
    if (this.currentUserId) {
    const index = comment.likes.indexOf(this.currentUserId);
    if (index === -1) {
    // Optimistically update the UI
    comment.likes.push(this.currentUserId);
    comment.isLiked = true;
    } else {
    // Optimistically update the UI
    comment.likes.splice(index, 1);
    comment.isLiked = false;
    }
    // Update like count optimistically
    comment.likeCount = comment.likes.length;
     
    this.commentService.toggleLike(comment._id, this.currentUserId).subscribe({
    next: () => {
    },
    error: (error) => {
    // Roll back UI changes on error
    if (index === -1) {
    comment.likes.pop(); // Remove the last element added
    comment.isLiked = false;
    } else {
    comment.likes.push(this.currentUserId);
    comment.isLiked = true;
    }
    console.error('Error updating like:', error);
    this.cdr.detectChanges();
    }
    });
    this.cdr.detectChanges();
    } else {
    console.error('Current user ID is null');
    }
  }
  

  /**
   * Handles the like event emitted by the socket service.
   * @param likeEvent - The like event object.
   */
  handleLikeEvent(likeEvent: any) {
    const comment = this.comments.find((comment) => comment._id === likeEvent._id);
    
    if (comment) {
      comment.likes = likeEvent.likes;
      comment.isLiked = comment.likes.includes(this.currentUserId);
      this.cdr.detectChanges();
    }
  }
  
}
