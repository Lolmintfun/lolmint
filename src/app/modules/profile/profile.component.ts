import { CommonModule, formatDate } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, Renderer2 } from '@angular/core';
import { ProfileService } from '../services/profile.service';
import { FormsModule, ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { ToastrModule, ToastrService } from 'ngx-toastr';
import { UserDetails } from '../interface/user-details';
import { Tab } from '../../enums/tab';
import { FileValidatorDirective } from '../shared/directive/file-validator.directive';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LocalstroageService } from '../../services/localstroage.service';
import { FirstSixLettersPipe } from "../../pipes/first-six-letters.pipe";
import { ContractService } from '../../services/contract.service';
import { TokenService } from '../../services/token.service';
import { formatDistanceToNowStrict } from 'date-fns';
import { environment } from '../../../environments/environment';
import { NumberSuffixPipe } from "../../pipes/number-suffix.pipe";
import { validators } from '../shared/Validators/validators';
import { NavigationService } from '../services/navigation.service';


@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, ToastrModule, FileValidatorDirective, FirstSixLettersPipe, RouterLink, NumberSuffixPipe],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {

  Tab = Tab; 
  activeTab: Tab = Tab.CoinsHeld;

  profileImage: string | null = null;
  showEditModal: boolean = false;
  userDetails: UserDetails | null = null;
  initialUserDetails: UserDetails | null = null; // Store initial data for comparison
  walletAddress: string | null = null;
  updateProfileForm!: FormGroup;
  errorMessage: string = '';
  secondaryErrorMessage: string = '';
  isFollowing: boolean = false;
  walletConnected: boolean = false;
  routeWalletAddress:any;
  coins:any;
  myReplies: any[] = [];
  notifications: any[] = [];
  likeCommentNotifications: any[] = [];
  followerNotifications: any[] = [];
  mentionNotifications: any[] = [];
  createdTokens: any[] = [];
  addCoinModal: boolean = false;
  isLoading: boolean = false;
  isProcessing: boolean = false;
  currentUrl: string = '';
  currentLabel: string = '';

  currentNetwork: string = '';

  tokenForm!: FormGroup;
  coinData: any[] = [];
  userWallet: string = '';
  coinImage: string = '';
  imageUrl: string = '';
  sampleEmail: any = '6bD0M@example.com'

  constructor(private profileService: ProfileService, private toastr: ToastrService,
    private route: ActivatedRoute, private localStroageService:LocalstroageService,private router:Router,
    private contractService:ContractService,private tokenService:TokenService, private renderer: Renderer2,
    private navigationService: NavigationService
  ) {
    this.updateProfileForm = new FormGroup({
      username: new FormControl ('', {
        validators: [Validators.required, Validators.maxLength(10)],
        updateOn: 'change' // This ensures validation updates as the user types
      }),
      bio: new FormControl(''),
      profilePicture: new FormControl(''), // Changed to optional
      twitter: new FormControl('',validators.twitterValidators),     // Optional
      telegram: new FormControl('',validators.telegramValidators),    // Optional
      email: new FormControl('',validators.mailValidators), // Optional

    });
  }

  ngOnInit() {
    
    this.walletAddress = this.localStroageService.getData('walletAddress');
    this.getRouteWalletAddress();
    this.getAllCoins();
    this.watchCurrentNetwork();

    this.initializeForm();

    this.currentNetwork = localStorage.getItem('network') ?? '';

    this.checkCurrentNetwork();

  }

  /**
   * Checks current network of the user and sets the url based on the network
   */
  checkCurrentNetwork(){
    if (this.currentNetwork === 'Holesky'){
      this.currentUrl = `${environment.HOLESKY_URL}${this.walletAddress}`;
      this.currentLabel = 'View on Holesky';
    }
    if (this.currentNetwork === 'Polygon'){
      this.currentUrl = `${environment.POLYGON_URL}${this.walletAddress}`;
      this.currentLabel = 'View on Polygonscan';
    }
    if(this.currentNetwork == 'bsc-testnet' || 'Binance Smart Chain Testnet'){
      this.currentUrl = `${environment.BSC_URL}${this.walletAddress}`;
      this.currentLabel = 'View on BSCscan';
       console.log('Current url: ', this.currentUrl);
      console.log('Current Label: ', this.currentLabel);
    }
  }

  /**
   * Subscribes to the ActivatedRoute's paramMap to get the walletAddress parameter
   * and fetches the user details for that wallet address
   */
  getRouteWalletAddress(){
    this.route.paramMap.subscribe(params => {
      this.routeWalletAddress = params.get('walletAddress');
     this.getProfile(this.routeWalletAddress);
   });
  }

  private watchCurrentNetwork(): void {
    if (this.currentNetwork === 'Holesky'){
      this.currentUrl = `${environment.HOLESKY_URL}${this.walletAddress}`;
      this.currentLabel = 'View on Holesky';
      console.log('Current url: ', this.currentUrl);
      console.log('Current Label: ', this.currentLabel);
    }
    if (this.currentNetwork === 'Polygon'){
      this.currentUrl = `${environment.POLYGON_URL}${this.walletAddress}`;
      this.currentLabel = 'View on Polygonscan';
    }
     if(this.currentNetwork == 'bsc-testnet' || 'Binance Smart Chain Testnet '){
      this.currentUrl = `${environment.BSC_URL}${this.walletAddress}`;
      this.currentLabel = 'View on BSCscan';
       console.log('Current url: ', this.currentUrl);
      console.log('Current Label: ', this.currentLabel);
    }

    
  }

  
  /**
   * Retrieves user details by their wallet address
   */
  getProfile(routeWalletAddress: any) {
    const addressToFetch = routeWalletAddress === this.walletAddress ? this.walletAddress : routeWalletAddress;
  
    if (addressToFetch) {
      this.profileService.getUserDetailsById(addressToFetch).subscribe({
        next: (response) => {          
          this.userDetails = response.data;
          this.userWallet = this.userDetails?.profile?.walletAddress;
          this.getCoinsHeldList();
          this.initialUserDetails = { ...response.data };
  
          // Get notifications and log them
          this.notifications = response.data.notifications;
          console.log('Notifications:', this.notifications);
  
          // Log specific notification categories separately
          if (this.notifications) {
            // Type assertion to make TypeScript recognize the keys
            this.likeCommentNotifications = (this.notifications as any)['like-comment-notification'] || [];
            this.followerNotifications = (this.notifications as any)['follower'] || [];
            this.mentionNotifications = (this.notifications as any)['mention-notification'] || [];
          }
          
          this.createdTokens = response.data.tokensWithCommentCount;
          console.log('Coin created: ', this.createdTokens);

          this.createdTokens.forEach(token => {
            const formatted = formatDistanceToNowStrict(new Date(token.createdAt));
            const [value, unit] = formatted.split(' ');
          
            if (unit.startsWith('second')) {
              token.formattedDate = `${value}s ago`;
            } else if (unit.startsWith('minute')) {
              token.formattedDate = `${value}m ago`;
            } else if (unit.startsWith('hour')) {
              token.formattedDate = `${value}h ago`;
            } else {
              token.formattedDate = `${formatted} ago`;
            }
          });

          this.myReplies = response.data.replies;
  
          // Check if the current user is in the followersList
          const userId = localStorage.getItem('userId');
          this.isFollowing = this.userDetails?.followersList.some((follower: { _id: string | null; }) => follower._id === userId);
  
          if (this.userDetails) {
            this.updateProfileForm.patchValue(this.userDetails);
          }
        },
        error: (error) => {
          this.toastr.error(error.error?.message || 'Failed to fetch profile');
        }
      });
    } else {
      this.toastr.error('Wallet address not found');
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
  
  switchTab(tab: Tab) {
    this.activeTab = tab;
  }

  openEditModal() {
    this.showEditModal = true;
    if (this.userDetails) {
      // Patch the form with the current values from userDetails
      this.updateProfileForm.patchValue({
        username: this.userDetails.profile.username,
        bio: this.userDetails.profile.bio,
        twitter: this.userDetails.profile.twitter || '',
        telegram: this.userDetails.profile.telegram || '',
        email: this.userDetails.profile.email || '',
      });
    }
  }

  closeEditModal() {
    this.showEditModal = false;
    this.errorMessage = '';
  }

  /**
   * Toggles the follow status of a user with the given id.
   * @param userId The id of the user to toggle follow status for
   */
  toggleFollow(userId: any) {
    if (this.walletAddress) {
      const currectUserId = localStorage.getItem('userId');
      if (this.userDetails) {
        this.isLoading = true;
        this.profileService.following(currectUserId, userId).subscribe({
          next: (response) => {
            this.isFollowing = !this.isFollowing;
            this.updateFollowersCount(); 
            this.isLoading = false;
          },
          error: (error) => {
            this.isLoading = false;
            this.toastr.error(error.error?.message || 'Failed to update follow status');
          }
        });
      }
    }
}

  /**
   * Updates the followers count for the user profile in local state.
   * The `followersCount` property is incremented if the user is now following,
   * or decremented if the user is now unfollowing.
   */
    updateFollowersCount() {
      if (this.userDetails?.profile) { 
        if (this.isFollowing) {
          this.userDetails.profile.followersCount++; 
        } else {
          this.userDetails.profile.followersCount--; 
        }
      }
    }
    
  /**
   * Determines whether file selected on
   * @param event 
   */
  onFileSelected(file: File) {
    const reader = new FileReader();
    reader.onload = (e) => {
      this.profileImage = e.target?.result as string | null;
      // Update form control with the new image and mark as dirty/touched
      this.updateProfileForm.patchValue({ profilePicture: file });
      this.updateProfileForm.get('profilePicture')?.markAsDirty();
      this.updateProfileForm.get('profilePicture')?.markAsTouched();
    };
    reader.readAsDataURL(file);
  }
  

  get f(){
    return this.updateProfileForm.controls;
  }

  
  /**
   * Navigates to profile
   * @param walletAddress 
   */
  navigateToProfile(walletAddress: any): void {
    this.router.navigate(['/profile', walletAddress]);
  }
  
/**
 * @returns true if there are any changes in the profile form
 */
hasChanges() {
    if (!this.userDetails || !this.updateProfileForm.valid) {
      console.log('No changes: userDetails missing or form invalid');
      return false;
    }

    const currentValues = this.updateProfileForm.value;
    const initialProfile = this.initialUserDetails?.profile;
    const isFormDirty = this.updateProfileForm.dirty;

    // Check if any relevant control is dirty or values have changed
    return (
      isFormDirty &&
      (this.updateProfileForm.get('username')?.dirty && currentValues.username !== (initialProfile?.username || '')) ||
      this.updateProfileForm.get('bio')?.dirty && currentValues.bio !== (initialProfile?.bio || '') ||
      this.updateProfileForm.get('email')?.dirty && currentValues.email !== (initialProfile?.email || '') ||
      this.updateProfileForm.get('twitter')?.dirty && currentValues.twitter !== (initialProfile?.twitter || '') ||
      this.updateProfileForm.get('telegram')?.dirty && currentValues.telegram !== (initialProfile?.telegram || '') ||
      this.updateProfileForm.get('profilePicture')?.dirty
    );
  }

  

/**
 * Fetches all coins associated with the current or route wallet address
 * and assigns them to the component's coins property.
 */
  async getAllCoins() {
    const addressToFetch = this.walletAddress === this.routeWalletAddress ? this.walletAddress : this.routeWalletAddress;
    if (addressToFetch) {
      this.coins = await this.contractService.getAllCoins(addressToFetch);
}
  } 
   /**
   * Updates profile using wallet address
   */
  updateProfile() {
    if (this.updateProfileForm.valid && this.walletAddress) {
      if (this.hasChanges()) {
        console.log('Changes detected. Proceeding with profile update.');
        
        const formValues = this.updateProfileForm.value;
  
        this.errorMessage = '';
  
        const formData = new FormData();
        const profilePicture = this.updateProfileForm.get('profilePicture')?.value;
        if (profilePicture) {
          formData.append('profilePicture', profilePicture);
        }
  
        if (formValues.username !== this.initialUserDetails?.profile.username) {
          formData.append('username', formValues.username);
        }
        if (formValues.bio !== this.initialUserDetails?.profile.bio) {
          formData.append('bio', formValues.bio);
        }
        if (formValues.twitter) {
          formData.append('twitter', formValues.twitter);
        }
        if (formValues.telegram) {
          formData.append('telegram', formValues.telegram);
        }
        if (formValues.email) {
          formData.append('email', formValues.email);
        }
        // Append other fields as needed
        this.profileService.updateUserDetailsById(this.walletAddress, formData).subscribe({
          next: (response) => {
            this.toastr.success('Profile updated successfully!');
            this.getProfile(this.walletAddress); // Refresh profile data
            this.closeEditModal();
            this.profileService.updateProfileData(response.data);
          },
          error: (error) => {
            this.errorMessage = error.error?.error?.message || 'An error occurred while updating the profile.';
          }
        });
      } else {
        console.log('No changes detected. Not updating profile.');
        this.toastr.info('No changes detected');
        this.closeEditModal();
      }
    }
  }

  
  /**
   * Initializes form for coin held
   */
  initializeForm(){
    this.tokenForm = new FormGroup({
      token : new FormControl('',[Validators.required, Validators.minLength(42), Validators.maxLength(42)])
    });
  }

  
  /**
   * Posts coins to the coins held
   */
  postCoins(){
    this.isProcessing = true;
    const token = this.tokenForm.get('token')?.value;
    const userId = this.userDetails?.profile?._id;

    if (!userId || !token) {
      this.toastr.error('User ID or token is missing');
      this.closeCoinModal();
      this.tokenForm.reset();
      this.isProcessing = false;
      return;
    }

    this.profileService.postCoinsHeld(userId, token).subscribe({
      next: (response: any) => {
        if (response.data?.message?.includes('already exists')) {
          this.toastr.warning('Coin already exists');
        } else {
          this.toastr.success('Coin added successfully');
        }
        this.closeCoinModal();
        this.tokenForm.reset();
        this.getCoinsHeldList();
        this.isProcessing = false;
      },
      error: (error: any) => {
        this.isProcessing = false;
        console.error('Error posting coin:', error);
        this.toastr.error('Failed to add coin');
        this.closeCoinModal();
        this.tokenForm.reset();
      }
    });
  }


  /**
   * Gets coins held list
   */
  async getCoinsHeldList() {
    const userId = this.userDetails?.profile?._id;
  
    this.profileService.getCoinsHeld(userId).subscribe({
      next: async (response) => {
        this.coinData = response.data;
  
        // Associate image URLs with each coin
        this.coinData.forEach((coin: any) => {
          coin.imageUrl = `https://ipfs.io/ipfs/${coin.tokenId.tokenImage}`;
        });
  
        // Fetch and assign balances
        for (let i = 0; i < this.coinData.length; i++) {
          const balance = await this.contractService.getBalance(
            this.userDetails?.profile?.walletAddress,
            this.coinData[i].tokenId?.token
          );
  
          this.coinData[i].token_balance = Number(balance);
        }
  
        console.log('Response of coins held: ', this.coinData);
      },
  
      error: (error) => {
        console.log('Error in listing coins held: ', error);
      },
    });
  }
  
  

  // navigateToProfile(walletAddres: any){
  //   this.router.navigate(['/profile',walletAddres]);
  // }

  navigateToToken(token: string){
    this.router.navigate(['/token',token]);
  }

  openCoinModal(){
    this.addCoinModal = true;
    this.renderer.setStyle(document.body, 'overflow', 'hidden');
   }

  closeCoinModal(){
    this.addCoinModal = false;
    this.renderer.removeStyle(document.body, 'overflow');
    this.tokenForm.reset();
  }

    /**
   * back to the previous page based on the route
   */
  goBack(): void {
    this.navigationService.goBack(); // Handles navigation history
  }
  
}