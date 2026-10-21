      let medicines = JSON.parse(localStorage.getItem("medicines")) || [];
      let notificationsEnabled = false;

      // Sayfa yüklendiğinde
      document.addEventListener("DOMContentLoaded", function () {
        loadMedicines();
        updateStats();
        checkNotificationPermission();
        updateNextReminder();

        // Her dakika güncelle
        setInterval(updateNextReminder, 60000);
        setInterval(checkMedicineTime, 60000);
      });

      // Bildirim iznini kontrol et
      function checkNotificationPermission() {
        if ("Notification" in window && Notification.permission === "granted") {
          notificationsEnabled = true;
          updateNotificationStatus();
        }
      }

      // Bildirimleri etkinleştir
      function enableNotifications() {
        if ("Notification" in window) {
          Notification.requestPermission().then((permission) => {
            if (permission === "granted") {
              notificationsEnabled = true;
              updateNotificationStatus();
              showNotification(
                "✅ Bildirimler Açıldı",
                "İlaç zamanlarınızda bildirim alacaksınız"
              );
            }
          });
        } else {
          alert("Bu tarayıcı bildirimleri desteklemiyor");
        }
      }

      // Bildirim durumunu güncelle
      function updateNotificationStatus() {
        const statusEl = document.getElementById("notificationStatus");
        const btnEl = document.getElementById("notificationBtn");

        if (notificationsEnabled) {
          statusEl.innerHTML = '<i class="fas fa-bell"></i> Bildirimler açık';
          statusEl.classList.add("enabled");
          btnEl.innerHTML = '<i class="fas fa-check"></i> Bildirimler Aktif';
          btnEl.className = "btn btn-success";
          btnEl.disabled = true;
        }
      }

      // Saat inputlarını oluştur
      function updateTimeInputs() {
        const frequency = parseInt(document.getElementById("frequency").value);
        const container = document.getElementById("timeInputs");
        container.innerHTML = "";

        for (let i = 0; i < frequency; i++) {
          const wrapper = document.createElement("div");
          wrapper.className = "time-input-wrapper";
          wrapper.innerHTML = `
                    <input type="time" name="time${i}" class="time-input" required>
                `;
          container.appendChild(wrapper);
        }
      }

      // Form gönder
      document
        .getElementById("medicineForm")
        .addEventListener("submit", function (e) {
          e.preventDefault();

          const name = document.getElementById("medicineName").value.trim();
          const dosage = document.getElementById("dosage").value.trim();
          const frequency = parseInt(
            document.getElementById("frequency").value
          );

          const times = [];
          for (let i = 0; i < frequency; i++) {
            const timeValue = document.querySelector(
              `input[name="time${i}"]`
            ).value;
            if (timeValue) times.push(timeValue);
          }

          if (times.length !== frequency) {
            alert("Lütfen tüm saatleri doldurun");
            return;
          }

          const medicine = {
            id: Date.now(),
            name,
            dosage,
            times: times.sort(),
            addedDate: new Date().toISOString(),
          };

          medicines.push(medicine);
          saveMedicines();

          // Formu temizle
          this.reset();
          document.getElementById("timeInputs").innerHTML = "";

          loadMedicines();
          updateStats();
          updateNextReminder();

          showNotification("✅ İlaç Eklendi", `${name} başarıyla kaydedildi`);
        });

      // İlaçları kaydet
      function saveMedicines() {
        localStorage.setItem("medicines", JSON.stringify(medicines));
      }

      // Kullanıcı girdisini HTML olarak yorumlanmaması için kaçışla
      function escapeHtml(text) {
        const div = document.createElement("div");
        div.textContent = text;
        return div.innerHTML;
      }

      // İlaçları listele
      function loadMedicines() {
        const container = document.getElementById("medicinesList");

        if (medicines.length === 0) {
          container.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-icon">
                            <i class="fas fa-prescription-bottle"></i>
                        </div>
                        <h3>Henüz ilaç eklenmemiş</h3>
                        <p>İlaçlarınızı ekleyerek hatırlatıcıları başlatın</p>
                    </div>
                `;
          return;
        }

        container.innerHTML = medicines
          .map(
            (medicine) => `
                <div class="medicine-item fade-in">
                    <div class="medicine-header">
                        <div class="medicine-info">
                            <h4>${escapeHtml(medicine.name)}</h4>
                            <div class="medicine-dosage">${escapeHtml(
                              medicine.dosage
                            )}</div>
                        </div>
                        <button class="btn btn-danger" onclick="deleteMedicine(${
                          medicine.id
                        })" title="İlacı Sil">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                    
                    <div class="time-badges">
                        ${medicine.times
                          .map(
                            (time) => `
                            <span class="time-badge">${time}</span>
                        `
                          )
                          .join("")}
                    </div>
                    
                    <div class="added-date">
                        <i class="fas fa-calendar"></i> 
                        ${new Date(medicine.addedDate).toLocaleDateString(
                          "tr-TR"
                        )} tarihinde eklendi
                    </div>
                </div>
            `
          )
          .join("");
      }

      // İlaç sil
      function deleteMedicine(id) {
        if (confirm("Bu ilacı silmek istediğinizden emin misiniz?")) {
          medicines = medicines.filter((m) => m.id !== id);
          saveMedicines();
          loadMedicines();
          updateStats();
          updateNextReminder();
        }
      }

      // İstatistikleri güncelle
      function updateStats() {
        const totalMedicines = medicines.length;
        const todayReminders = medicines.reduce(
          (sum, m) => sum + m.times.length,
          0
        );

        document.getElementById("totalMedicines").textContent = totalMedicines;
        document.getElementById("todayReminders").textContent = todayReminders;
      }

      // Sonraki hatırlatıcıyı bul
      function updateNextReminder() {
        const now = new Date();
        const currentTime =
          now.getHours().toString().padStart(2, "0") +
          ":" +
          now.getMinutes().toString().padStart(2, "0");

        let allTimes = [];
        medicines.forEach((medicine) => {
          medicine.times.forEach((time) => {
            allTimes.push(time);
          });
        });

        allTimes.sort();

        // Bugün kalan saatleri bul
        const remainingTimes = allTimes.filter((time) => time > currentTime);

        let nextTime = "--:--";
        if (remainingTimes.length > 0) {
          nextTime = remainingTimes[0];
        } else if (allTimes.length > 0) {
          // Yarının ilk saati
          nextTime = allTimes[0];
        }

        document.getElementById("nextReminder").textContent = nextTime;
      }

      // İlaç zamanını kontrol et
      function checkMedicineTime() {
        if (!notificationsEnabled) return;

        const now = new Date();
        const currentTime =
          now.getHours().toString().padStart(2, "0") +
          ":" +
          now.getMinutes().toString().padStart(2, "0");

        medicines.forEach((medicine) => {
          if (medicine.times.includes(currentTime)) {
            showNotification(
              "🔔 İlaç Zamanı!",
              `${medicine.name} - ${medicine.dosage} almanızın zamanı geldi`
            );
          }
        });
      }

      // Bildirim göster (mümkünse service worker üzerinden; Android Chrome bunu gerektirir)
      function showNotification(title, body) {
        if (!notificationsEnabled || !("Notification" in window)) return;
        const options = {
          body: body,
          icon: "icon-192.png",
          badge: "icon-192.png",
          tag: "medicine-reminder",
          requireInteraction: true,
        };
        if ("serviceWorker" in navigator) {
          navigator.serviceWorker.ready
            .then((registration) => registration.showNotification(title, options))
            .catch(() => new Notification(title, options));
        } else {
          const notification = new Notification(title, options);
          // Bildirimi 10 saniye sonra kapat
          setTimeout(() => notification.close(), 10000);
        }
      }
