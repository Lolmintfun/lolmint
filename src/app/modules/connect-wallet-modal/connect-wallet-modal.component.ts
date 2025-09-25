import { Component } from '@angular/core';
import { WalletService } from '../../services/wallet.service';
import { ToastrService } from 'ngx-toastr';
import { ModalService } from '../../services/modal.service';

@Component({
  selector: 'app-connect-wallet-modal',
  standalone: true,
  imports: [],
  templateUrl: './connect-wallet-modal.component.html',
  styleUrl: './connect-wallet-modal.component.css'
})
export class ConnectWalletModalComponent {

  constructor(
    private walletService: WalletService,
    private modalService: ModalService
  ) {}

  /**
   * 
   * @param type 
   * Connect  the wallet Based on the selete type
   */
  connectWallet(type: 'injected' | 'coinbase' | 'walletConnect' | 'metaMask') {
    this.walletService.connectWallet(type);
  }

  /**
   * Disconnect the Wallet
   * Call the Wallet Service Ts. file
   */
  disconnectWallet() {
    this.walletService.disconnectWallet();
  }

  /**
   * Close the Connect Wallet Modal
   */
  closeModal(){
    this.modalService.close()
  }

}
