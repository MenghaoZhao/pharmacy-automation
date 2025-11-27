// 监听来自popup.js的消息
chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
  if (request.action === 'login') {
    // 获取保存的登录信息
    chrome.storage.sync.get(['kinrayUsername', 'kinrayPassword'], function(items) {
      if (!items.kinrayUsername || !items.kinrayPassword) {
        sendResponse({status: 'error', error: '请先保存登录信息'});
        return;
      }

      // 自动填充用户名和密码
      const usernameInput = document.getElementById('okta-signin-username');
      const passwordInput = document.getElementById('okta-signin-password');
      const loginButton = document.getElementById('okta-signin-submit');

      if (!usernameInput || !passwordInput || !loginButton) {
        sendResponse({status: 'error', error: '登录页面元素未找到'});
        return;
      }

      // 填充用户名并触发输入事件
      usernameInput.value = items.kinrayUsername;
      usernameInput.dispatchEvent(new Event('input', { bubbles: true }));
      usernameInput.dispatchEvent(new Event('change', { bubbles: true }));

      // 填充密码并触发输入事件
      passwordInput.value = items.kinrayPassword;
      passwordInput.dispatchEvent(new Event('input', { bubbles: true }));
      passwordInput.dispatchEvent(new Event('change', { bubbles: true }));

      // 等待输入事件被处理
      setTimeout(function() {
        // 点击登录按钮
        loginButton.click();
      }, 500);

      // 等待OTP页面加载
      const otpWaiter = setInterval(function() {
        const otpInput = document.getElementById('input72');
        const smsButton = document.querySelector('a.sms-request-button');

        if (otpInput && smsButton) {
          clearInterval(otpWaiter);

          // 点击发送短信验证码按钮
          smsButton.click();

          // 提示用户输入验证码
          const smsCode = prompt('请输入收到的短信验证码:');
          if (smsCode) {
            otpInput.value = smsCode;

            // 点击验证按钮
            const verifyButton = document.querySelector('input[type="submit"][value="验证"]');
            if (verifyButton) {
              verifyButton.click();
              sendResponse({status: 'success'});
            } else {
              sendResponse({status: 'error', error: '验证按钮未找到'});
            }
          } else {
            sendResponse({status: 'error', error: '未输入验证码'});
          }
        }
      }, 1000);

      // 设置超时时间
      setTimeout(function() {
        clearInterval(otpWaiter);
        if (!responseSent) {
          sendResponse({status: 'error', error: 'OTP页面加载超时'});
        }
      }, 30000);

      let responseSent = false;
    });

    // 保持消息通道开放，直到发送响应
    return true;
  }
});