
export const xrp = {
  async getDepositAddress(userId: string){
    return { address: 'rEXAMPLE', destinationTag: 123456 }; // Shared address + tag per user
  }
};
