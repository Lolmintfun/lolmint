import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommentService } from '../../../services/comment.service';
import { ToastrService } from 'ngx-toastr';
import { FileValidatorDirective } from '../../../shared/directive/file-validator.directive';
import { nonWhitespaceValidator } from '../../../shared/Validators/empty-space-validator';
import { CommonModule } from '@angular/common';
import { SocketService } from '../../../../services/socket.service';

@Component({
  selector: 'app-comment-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, FileValidatorDirective],
  templateUrl: './comment-modal.component.html',
  styleUrls: ['./comment-modal.component.css']
})
export class CommentModalComponent implements OnInit {
  @Input() tokenAddress: string | null = null;
  @Input() parentCommentId: string | null = null;  
  @Output() closeModal = new EventEmitter<void>();
  @Output() commentPosted = new EventEmitter<void>();

  commentForm: FormGroup;
  walletAddress: string | null = null;
  selectedImage: string | null = null;
  isReply: boolean = false;
  selectedImageName: string | null = null; 
  comments: any[] = [];
  isPosting: boolean = false

  constructor(
    private fb: FormBuilder,
    private commentService: CommentService,
    private toastr: ToastrService,
    private socketService:SocketService
  ) {
    this.commentForm = this.fb.group({
      comment: ['', [Validators.required, nonWhitespaceValidator()]],
      coinAddress: [null],
      image: [null]
    });
  }

  ngOnInit() {
    this.walletAddress = localStorage.getItem('walletAddress');

    if (this.tokenAddress) {
      this.commentForm.patchValue({
        coinAddress: this.tokenAddress
      });
    }
    this.listenForSocketEvents();
  }

/**
 * Listens for socket events related to comments.
 * Subscribes to 'comment_created' and 'like_comment' events from the SocketService.
 * 
 * On 'comment_created', adds the new comment to the local comments array.
 * On 'like_comment', updates the like status and likes array of the specific comment.
 */
  listenForSocketEvents() {
    this.socketService.onCommentCreated().subscribe((newComment) => {
    this.comments.push(newComment); // Add the new comment to the list
    });

    this.socketService.onCommentLiked().subscribe((likeData) => {
      // Find the specific comment and update its like status
      const comment = this.comments.find(c => c._id === likeData.commentId);
      if (comment) {
        comment.isLiked = likeData.isLiked;
        comment.likes = likeData.likes; // Update likes array
      }
    });
  }

/**
 * Prepares the comment form for replying to a specific comment.
 * Sets the modal to reply mode, assigns the parent comment ID, 
 * and prefixes the comment input with the parent ID.
 * 
 * @param parentId - The ID of the parent comment to reply to.
 */
  openForReply(parentId: string) {
    this.isReply = true;
    this.parentCommentId = parentId;
    this.commentForm.patchValue({
      comment: `@${parentId} `
    });
  }

  /**
   * Called when a file is selected for upload.
   * Reads the selected file and sets the base64 image data for preview.
   * Also sets the file name (without the path).
   * @param file The selected file.
   */
  onFileSelected(file: File) {
    const reader = new FileReader();
  
    reader.onload = () => {
      if (reader.result) {
        // Convert the result to a Blob and store it for use
        const imageBlob = new Blob([reader.result as ArrayBuffer], { type: file.type });
  
        // Append the binary data to the form
        this.commentForm.patchValue({
          image: imageBlob // Replace the field with the Blob content
        });
  
        // Optionally, set the selected image name for display
        this.selectedImageName = file.name;
      }
    };
  
    reader.readAsArrayBuffer(file); // Read file as ArrayBuffer to get binary data
  }
  
  /**
   * Emits the closeModal event and resets the modal's form.
   * This should be called when the modal is closed to reset the form and notify the parent component.
   */
  close() {
    this.closeModal.emit();
    this.resetModal();
  }

/**
 * Handles the submission of the comment form.
 * Checks if the form is valid and the wallet address is available.
 * If both conditions are met, it calls the commentService to post the comment.
 * If the comment is successfully posted, it emits the commentPosted event and resets the modal.
 * If there is an error, it logs the error to the console.
 */
submit() {
  this.isPosting = true;
  const commentValue = this.commentForm.value.comment.trim();
  const isReplyInitialValue = this.isReply && commentValue === `@${this.parentCommentId}`;

  // Prevent submission if the comment is just the initial parent comment ID
  if (isReplyInitialValue || !commentValue) {
      this.toastr.error('Enter your comment!');
      this.isPosting = false;
      return;
  }

  if (this.commentForm.valid && this.walletAddress) {
      const formData = new FormData();
      formData.append('comment', commentValue); // Use the trimmed value
      formData.append('coinAddress', this.commentForm.value.coinAddress || '');

      // Append the binary image data
      if (this.commentForm.value.image && this.selectedImageName) {
        formData.append('commentImage', this.commentForm.value.image, this.selectedImageName);
      }


      if (this.isReply && this.parentCommentId) {
          formData.append('parentCommentId', this.parentCommentId);
      }

      const commentObservable = this.isReply
          ? this.commentService.replyComment(this.walletAddress, formData)
          : this.commentService.postComment(this.walletAddress, formData);

      commentObservable.subscribe({
          next: (response) => {
              this.socketService.emitEvent('comment_created', response);
              this.commentPosted.emit();
              this.toastr.success(this.isReply ? 'Reply posted!' : 'Comment posted!');
              this.isPosting = false;
              this.resetModal();
              this.close();
          },
          error: (error: any) => {
              this.isPosting = false;
              console.error('Error posting comment:', error);
              this.toastr.error('Failed to post comment');
          }
      });
  } else {
      this.isPosting = false;
      this.toastr.error('Please fill out the form correctly and connect your wallet.');
  }
}
  private resetModal() {
    this.commentForm.reset();
    this.selectedImage = null;
    this.parentCommentId = null;
    this.isReply = false;
  }
}
