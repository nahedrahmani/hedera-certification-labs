const { Client,PrivateKey, AccountCreateTransaction, AccountBalanceQuery, Hbar, TransferTransaction } = require("@hashgraph/sdk") ;
require('dotenv').config();

async function environmentSetup() {
    //Grab your Hedera testnet account ID and private key from your .env file
    const myAccountId = process.env.MY_ACCOUNT_ID;
    const myPrivateKey = process.env.MY_PRIVATE_KEY;

    // if we weren't able to grab it, we should throw a new error
    if (!myAccountId || !myPrivateKey) {
        throw new Error ("Environment variables MY_ACCOUNT_ID and MY_PRIVATE_KEY must be present");
    
    }

    //Create your Hedera Testnet client
    const client = Client.forTestnet();

    //create your local client
    const node =

    //Set your account as the client's operator
    client.setOperator(myAccountId,myPrivateKey);

    //set the default maximum transaction fee (in Hbar)
    client.setDefaultMaxTransactionFee(new Hbar(100));

    //set the maximum payment for queries (in Hbar)
    client.setMaxQueryPayment(new Hbar(50));

    //create new keys
    const newAccountPrivateKey = PrivateKey.generateED25519();
    const newAccountPublicKey = newAccountPrivateKey.publicKey;

    const newAccount = await new AccountCreateTransaction()
        .setKey(newAccountPublicKey)
        .setInitialBalance(Hbar.fromTinybars(1000))
        .execute(client);

    // Get the new account ID
    const getReceipt = await newAccount.getReceipt(client);
    const newAccountId = getReceipt.accountId;

    //log the account ID
    console.log("the new account ID is: " + newAccountId);

    //verify the account balance
    const accountBalance = await new AccountBalanceQuery()
        .setAccountId(newAccountId)
        .execute(client);

    console.log("the new account balance is: " + accountBalance.hbars.toTinybars()+" tinybar.");

    //create the transfer transaction
    const sendHbar = await new TransferTransaction()
        .addHbarTransfer(myAccountId, Hbar.fromTinybars(-1000)) //sending account
        .addHbarTransfer(newAccountId, Hbar.fromTinybars(1000)) //receiving account
        .execute(client);

        //verify the transaction reached consensus
        const transactionReceipt = await sendHbar.getReceipt(client);
        console.log("the transfer transaction from my account to the new account was: " + transactionReceipt.status.toString());


}
environmentSetup();

