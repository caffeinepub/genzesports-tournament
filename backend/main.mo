import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import MixinStorage "blob-storage/Mixin";
import List "mo:core/List";
import Map "mo:core/Map";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import Storage "blob-storage/Storage";

actor {
  include MixinStorage();
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  type Tournament = {
    id : Text;
    name : Text;
    game : Text;
    date : Text;
    prizePool : Nat;
    entryFee : Nat;
    totalSlots : Nat;
    registeredSlots : Nat;
    description : Text;
    status : Text;
  };

  type PlayerRegistration = {
    tournamentId : Text;
    playerName : Text;
    playerEmail : Text;
    phone : Text;
    paymentScreenshot : ?Storage.ExternalBlob;
    status : Text;
  };

  let tournaments = Map.empty<Text, Tournament>();
  let registrations = Map.empty<Text, List.List<PlayerRegistration>>();

  public query ({ caller }) func getAllTournaments() : async [Tournament] {
    tournaments.values().toArray();
  };

  public shared ({ caller }) func createTournament(
    name : Text,
    game : Text,
    date : Text,
    prizePool : Nat,
    entryFee : Nat,
    totalSlots : Nat,
    description : Text,
  ) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create tournaments");
    };

    let tournamentId = name;

    let tournament : Tournament = {
      id = tournamentId;
      name;
      game;
      date;
      prizePool;
      entryFee;
      totalSlots;
      registeredSlots = 0;
      description;
      status = "Upcoming";
    };

    tournaments.add(tournamentId, tournament);
    tournamentId;
  };

  public shared ({ caller }) func updateTournament(
    id : Text,
    name : Text,
    game : Text,
    date : Text,
    prizePool : Nat,
    entryFee : Nat,
    totalSlots : Nat,
    registeredSlots : Nat,
    description : Text,
    status : Text,
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update tournaments");
    };

    switch (tournaments.get(id)) {
      case (null) {
        Runtime.trap("Tournament does not exist");
      };
      case (?_) {
        let tournament : Tournament = {
          id;
          name;
          game;
          date;
          prizePool;
          entryFee;
          totalSlots;
          registeredSlots;
          description;
          status;
        };
        tournaments.add(id, tournament);
      };
    };
  };

  public shared ({ caller }) func deleteTournament(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete tournaments");
    };

    switch (tournaments.get(id)) {
      case (null) {
        Runtime.trap("Tournament does not exist");
      };
      case (?_) {
        tournaments.remove(id);
        registrations.remove(id);
      };
    };
  };

  public shared ({ caller }) func registerPlayer(tournamentId : Text, playerName : Text, playerEmail : Text, phone : Text, paymentScreenshot : ?Storage.ExternalBlob) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can register for tournaments");
    };

    switch (tournaments.get(tournamentId)) {
      case (null) {
        Runtime.trap("Tournament does not exist");
      };
      case (?tournament) {
        if (tournament.registeredSlots >= tournament.totalSlots) {
          Runtime.trap("No available slots");
        };

        let registrationInfo : PlayerRegistration = {
          tournamentId;
          playerName;
          playerEmail;
          phone;
          paymentScreenshot;
          status = "pending";
        };

        let tournamentRegistrations = switch (registrations.get(tournamentId)) {
          case (null) {
            let newList = List.empty<PlayerRegistration>();
            registrations.add(tournamentId, newList);
            newList;
          };
          case (?existing) {
            existing;
          };
        };

        tournamentRegistrations.add(registrationInfo);
      };
    };
  };

  public shared ({ caller }) func updateRegistrationStatus(tournamentId : Text, playerEmail : Text, status : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update registration status");
    };

    switch (registrations.get(tournamentId)) {
      case (null) {
        Runtime.trap("Cannot find registration with email " # playerEmail # " for tournament " # tournamentId # " Cannot update status to:" # status);
      };
      case (?regList) {
        var previousStatus : ?Text = null;
        let updatedRegistrations = regList.map<PlayerRegistration, PlayerRegistration>(
          func(registration) {
            if (registration.playerEmail == playerEmail) {
              if (registration.status != status) {
                previousStatus := ?registration.status;
                { registration with status };
              } else {
                registration;
              };
            } else {
              registration;
            };
          }
        );
        registrations.add(tournamentId, updatedRegistrations);

        switch (previousStatus) {
          case (null) {};
          case (?prevStatus) {
            switch (tournaments.get(tournamentId)) {
              case (null) {};
              case (?tournament) {
                let newRegisteredSlots : Nat = if (status == "approved" and prevStatus != "approved") {
                  tournament.registeredSlots + 1;
                } else if (status == "disapproved" and prevStatus == "approved") {
                  if (tournament.registeredSlots > 0) {
                    tournament.registeredSlots - 1;
                  } else {
                    0;
                  };
                } else {
                  tournament.registeredSlots;
                };
                tournaments.add(
                  tournamentId,
                  { tournament with registeredSlots = newRegisteredSlots },
                );
              };
            };
          };
        };
      };
    };
  };

  public query ({ caller }) func getRegistrationsByTournament(tournamentId : Text) : async [PlayerRegistration] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all registrations");
    };

    switch (registrations.get(tournamentId)) {
      case (null) { [] };
      case (?regList) { regList.toArray() };
    };
  };

  public query ({ caller }) func getTournament(id : Text) : async Tournament {
    switch (tournaments.get(id) : ?Tournament) {
      case (null) {
        Runtime.trap("Tournament does not exist. Tournament id: " # id);
      };
      case (?tournament) { tournament };
    };
  };
};
