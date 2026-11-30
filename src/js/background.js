const displayWelcomePage = () => {
  const url = chrome.runtime.getURL('src/html/welcome.html');
  chrome.tabs.create({ url: url, active: true });
};

const closeTab = sender => {
  if (sender?.tab?.id != null) chrome.tabs.remove(sender.tab.id);
};

const handleMessage = (request, sender) => {
  if (!request) {
    console.log('Received undefined message');
    return;
  }

  if (request.action === 'customCommitMessageUpdated') {
    chrome.storage.local.set({ custom_commit_message: request.message });
  }

  if (request.closeWebPage) {
    if (request.isSuccess) {
      chrome.storage.local.set(
        {
          leethub_username: request.username,
          leethub_token: request.token,
          pipe_leethub: false,
        },
        () => {
          closeTab(sender);
          displayWelcomePage();
        },
      );
    } else {
      chrome.storage.local.set({ pipe_leethub: false });
      console.error('GitHub authorization failed');
    }
  }
};

chrome.runtime.onMessage.addListener(handleMessage);
